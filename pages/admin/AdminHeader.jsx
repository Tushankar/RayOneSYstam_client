import React, { useState, useRef, useEffect } from "react";
import { Menu, Search, User, LogOut } from "lucide-react";
import { useAuth } from "../../src/contexts/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import { UserService, KYCService } from "../../src/services/apiService";
import { API_BASE_URL } from "../../src/config/firebase.js";

const AdminHeader = ({ sidebarOpen, setSidebarOpen, title }) => {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  // Search state
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const debounceRef = useRef(null);
  const containerRef = useRef(null);
  const mobileSearchRef = useRef(null);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (err) {
      console.warn("Sign out failed", err);
    }
    navigate("/admin");
  };

  // Click outside to close suggestions and mobile search
  useEffect(() => {
    const onDoc = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setSuggestions([]);
      }
      if (
        mobileSearchRef.current &&
        !mobileSearchRef.current.contains(e.target)
      ) {
        setMobileSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const doSearch = async (text) => {
    const q = (text || "").trim();
    if (!q) {
      setSuggestions([]);
      setSearchError(null);
      return;
    }

    setLoadingSearch(true);
    setSearchError(null);

    try {
      // Run queries in parallel where possible. Some endpoints require admin token.
      const adminToken = localStorage.getItem("admin_token");

      const usersPromise = (async () => {
        try {
          // request a reasonable number and filter client-side for fuzzy matches
          const res = await UserService.getAllUsers(50);
          if (res && res.success && Array.isArray(res.users)) return res.users;
        } catch (e) {
          // ignore
        }
        return [];
      })();

      const prequalPromise = (async () => {
        try {
          const res = await KYCService.getAllKYCSubmissions(null, 50);
          // KYCService.getAllKYCSubmissions returns API response directly
          if (res && Array.isArray(res)) return res;
          if (res && res.success && Array.isArray(res.data)) return res.data;
          if (res && res.submissions) return res.submissions;
        } catch (e) {}
        return [];
      })();

      const storePromise = (async () => {
        try {
          if (!adminToken) return [];
          const resp = await fetch(`${API_BASE_URL}/store-requests`, {
            headers: { Authorization: `Bearer ${adminToken}` },
          });
          const j = await resp.json();
          if (j && j.success && Array.isArray(j.data)) return j.data;
        } catch (e) {}
        return [];
      })();

      const expertPromise = (async () => {
        try {
          if (!adminToken) return [];
          const resp = await fetch(`${API_BASE_URL}/expert-requests`, {
            headers: { Authorization: `Bearer ${adminToken}` },
          });
          const j = await resp.json();
          if (j && j.success && Array.isArray(j.data)) return j.data;
        } catch (e) {}
        return [];
      })();

      const [users, prequals, stores, experts] = await Promise.all([
        usersPromise,
        prequalPromise,
        storePromise,
        expertPromise,
      ]);

      const qlc = q.toLowerCase();
      const results = [];

      // Users
      users
        .filter((u) => {
          const name = (u.name || u.displayName || "").toLowerCase();
          const email = (u.email || "").toLowerCase();
          return name.includes(qlc) || email.includes(qlc);
        })
        .slice(0, 5)
        .forEach((u) =>
          results.push({
            type: "User",
            title: u.name || u.displayName || u.email || "User",
            subtitle: u.email || "",
            id: u.id || u._id || u.uid || null,
            route: "/admin/users",
          })
        );

      // Prequals (public prequal submissions)
      prequals
        .filter((p) => {
          const name = (p.name || "").toLowerCase();
          const email = (p.email || "").toLowerCase();
          const phone = (p.phone || "").toLowerCase();
          return (
            name.includes(qlc) || email.includes(qlc) || phone.includes(qlc)
          );
        })
        .slice(0, 5)
        .forEach((p) =>
          results.push({
            type: "Prequalification",
            title: p.name || p.email || p.phone || "Prequalification",
            subtitle: p.email || p.phone || "",
            id: p.id || p.leadId || null,
            route: "/admin/prequalifications",
          })
        );

      // Store requests
      stores
        .filter((s) => {
          const storeName = (s.storeName || "").toLowerCase();
          const userName = (s.userName || s.user || "").toLowerCase();
          const email = (s.email || "").toLowerCase();
          return (
            storeName.includes(qlc) ||
            userName.includes(qlc) ||
            email.includes(qlc)
          );
        })
        .slice(0, 5)
        .forEach((s) =>
          results.push({
            type: "Store Request",
            title: s.storeName || s.store || "Store Request",
            subtitle: s.userName || s.email || "",
            id: s.id || s._id || null,
            route: "/admin/store-requests",
          })
        );

      // Expert requests
      experts
        .filter((e) => {
          const name = (e.fullName || e.name || "").toLowerCase();
          const email = (e.email || "").toLowerCase();
          const business = (e.businessType || "").toLowerCase();
          return (
            name.includes(qlc) || email.includes(qlc) || business.includes(qlc)
          );
        })
        .slice(0, 5)
        .forEach((e) =>
          results.push({
            type: "Expert Request",
            title: e.fullName || e.name || e.email || "Expert Request",
            subtitle: e.email || e.businessType || "",
            id: e.id || e._id || null,
            route: "/admin/expert-requests",
          })
        );

      // Limit total suggestions
      setSuggestions(results.slice(0, 8));
    } catch (err) {
      console.error("Search failed:", err);
      setSearchError("Search failed");
      setSuggestions([]);
    } finally {
      setLoadingSearch(false);
    }
  };

  const onChange = (v) => {
    setQuery(v);
    setSearchError(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(v), 300);
  };

  const onSelect = (item) => {
    setQuery("");
    setSuggestions([]);
    setMobileSearchOpen(false);
    // navigate to the page — we keep simple mapping to admin pages
    if (item && item.route) {
      // add an identifying query so the target page can optionally use it
      const search = item.id ? `?id=${encodeURIComponent(item.id)}` : "";
      navigate(`${item.route}${search}`);
    }
  };

  return (
    <header
      className="bg-white shadow-sm border-b border-gray-200 fixed top-0 right-0 left-0 lg:left-64 z-30"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)",
        backgroundSize: "20px 20px",
      }}
    >
      <div className="px-3 sm:px-4 lg:px-6">
        <div className="flex justify-between items-center h-14 sm:h-16">
          <div className="flex items-center min-w-0">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-orange-500"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h1
              className="ml-2 sm:ml-3 lg:ml-0 text-lg sm:text-xl font-semibold text-gray-900 truncate max-w-[120px] sm:max-w-[200px] md:max-w-[300px] lg:max-w-none"
              title={title}
            >
              {title}
            </h1>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4 ml-4 sm:ml-6">
            {/* Mobile Search Button - Visible on small screens */}
            <button
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              className="md:hidden p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-full"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Desktop Search Bar - Hidden on small screens, visible on medium+ */}
            <div ref={containerRef} className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={query}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Search..."
                aria-label="Admin Search"
                className="pl-10 pr-4 py-2 bg-white/80 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 text-sm w-64 lg:w-80"
              />

              {suggestions.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                  <ul className="max-h-64 overflow-auto">
                    {suggestions.map((s, idx) => (
                      <li
                        key={idx}
                        onClick={() => onSelect(s)}
                        className="px-3 py-2 hover:bg-gray-50 cursor-pointer"
                      >
                        <div className="text-sm font-medium text-gray-800">
                          {s.title}
                        </div>
                        <div className="text-xs text-gray-500">
                          {s.type} {s.subtitle ? `• ${s.subtitle}` : ""}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {loadingSearch && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs">
                  Searching...
                </div>
              )}

              {searchError && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-red-500 text-xs">
                  !
                </div>
              )}
            </div>

            {/* User Info and Logout */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600" />
              </div>
              <div className="hidden lg:block">
                <p className="text-sm font-medium text-gray-700">Admin</p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 sm:p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-full"
              >
                <LogOut className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Search Overlay */}
      {mobileSearchOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black bg-opacity-50">
          <div className="bg-white border-b border-gray-200 px-4 py-3">
            <div ref={mobileSearchRef} className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={query}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Search users, prequals, stores..."
                aria-label="Mobile Admin Search"
                className="pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 text-sm w-full"
                autoFocus
              />

              {suggestions.length > 0 && (
                <div className="mt-2 bg-white rounded-md shadow-lg border border-gray-200 max-h-64 overflow-auto">
                  <ul>
                    {suggestions.map((s, idx) => (
                      <li
                        key={idx}
                        onClick={() => {
                          onSelect(s);
                          setMobileSearchOpen(false);
                        }}
                        className="px-3 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                      >
                        <div className="text-sm font-medium text-gray-800">
                          {s.title}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {s.type} {s.subtitle ? `• ${s.subtitle}` : ""}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {loadingSearch && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs">
                  Searching...
                </div>
              )}

              {searchError && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-red-500 text-xs">
                  Error
                </div>
              )}
            </div>

            <button
              onClick={() => setMobileSearchOpen(false)}
              className="mt-3 w-full py-2 text-center text-gray-500 text-sm hover:text-gray-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default AdminHeader;
