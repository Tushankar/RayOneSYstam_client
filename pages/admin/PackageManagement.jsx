import React, { useEffect, useState } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Package,
  DollarSign,
  Users,
  Eye,
  X,
} from "lucide-react";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";

const PackageManagement = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [packages, setPackages] = useState([]);

  useEffect(() => {
    setLoading(true);
    setError("");
    const apiUrl = import.meta.env.VITE_API_URL;
    fetch(`${apiUrl}/packages`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) throw new Error(data.error || "Failed to load");
        setPackages(data.packages || []);
      })
      .catch((err) => setError(err.message || "Load failed"))
      .finally(() => setLoading(false));
  }, []);

  const [newPackage, setNewPackage] = useState({
    name: "",
    price: "",
    duration: "monthly",
    features: [""],
    status: "active",
  });

  const handleCreatePackage = () => {
    // create on backend
    setLoading(true);
    setError("");
    const apiUrl = import.meta.env.VITE_API_URL;
    fetch(`${apiUrl}/packages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPackage),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) throw new Error(data.error || "Failed to create");
        setPackages((prev) => [data.package, ...prev]);
        setShowCreateModal(false);
        setNewPackage({
          name: "",
          price: "",
          duration: "monthly",
          features: [""],
          status: "active",
        });
      })
      .catch((err) => setError(err.message || "Create failed"))
      .finally(() => setLoading(false));
  };

  const addFeature = () => {
    setNewPackage((prev) => ({
      ...prev,
      features: [...prev.features, ""],
    }));
  };

  const updateFeature = (index, value) => {
    setNewPackage((prev) => ({
      ...prev,
      features: prev.features.map((feature, i) =>
        i === index ? value : feature
      ),
    }));
  };

  const removeFeature = (index) => {
    setNewPackage((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  // Package view/edit/delete modal state
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [modalPackage, setModalPackage] = useState(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [packageToDelete, setPackageToDelete] = useState(null);

  const openViewModal = (pkg) => {
    setModalPackage(pkg);
    setViewModalOpen(true);
  };
  const closeViewModal = () => {
    setModalPackage(null);
    setViewModalOpen(false);
  };

  const openEditModal = (pkg) => {
    setEditForm({ ...pkg });
    setEditModalOpen(true);
  };
  const closeEditModal = () => {
    setEditForm(null);
    setEditModalOpen(false);
  };

  const saveEditPackage = () => {
    if (!editForm) return;
    setLoading(true);
    setError("");
    const apiUrl = import.meta.env.VITE_API_URL;
    fetch(`${apiUrl}/packages/${editForm.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) throw new Error(data.error || "Update failed");
        setPackages((prev) =>
          prev.map((p) =>
            p.id === editForm.id
              ? { ...p, ...editForm, price: parseFloat(editForm.price) || 0 }
              : p
          )
        );
        closeEditModal();
      })
      .catch((err) => setError(err.message || "Update failed"))
      .finally(() => setLoading(false));
  };

  const openDeleteModal = (pkg) => {
    setPackageToDelete(pkg);
    setDeleteModalOpen(true);
  };
  const closeDeleteModal = () => {
    setPackageToDelete(null);
    setDeleteModalOpen(false);
  };
  const confirmDeletePackage = () => {
    if (!packageToDelete) return;
    setLoading(true);
    setError("");
    const apiUrl = import.meta.env.VITE_API_URL;
    fetch(`${apiUrl}/packages/${packageToDelete.id}`, { method: "DELETE" })
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) throw new Error(data.error || "Delete failed");
        setPackages((prev) => prev.filter((p) => p.id !== packageToDelete.id));
        closeDeleteModal();
      })
      .catch((err) => setError(err.message || "Delete failed"))
      .finally(() => setLoading(false));
  };

  // helpers for editing features in editForm
  const addEditFeature = () =>
    setEditForm((prev) => ({
      ...prev,
      features: [...(prev.features || []), ""],
    }));
  const updateEditFeature = (index, value) =>
    setEditForm((prev) => ({
      ...prev,
      features: prev.features.map((f, i) => (i === index ? value : f)),
    }));
  const removeEditFeature = (index) =>
    setEditForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));

  return (
    <div className="min-h-screen bg-gray-50 flex w-full">
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeItem="Packages"
      />

      <div className="flex-1 lg:ml-64 min-w-0">
        <AdminHeader
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="Package Management"
        />

        <div className="pt-20 sm:pt-24 px-4 sm:px-6 lg:px-8 py-6">
          {error && <div className="mb-4 text-sm text-red-600">{error}</div>}
          {/* Header with Create Button */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Packages</h2>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Package
            </button>
          </div>

          {/* Packages Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
                        <Package className="w-5 h-5 text-orange-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        {pkg.name}
                      </h3>
                    </div>
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                      {pkg.status}
                    </span>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-baseline">
                      <span className="text-3xl font-bold text-gray-900">
                        ${pkg.price}
                      </span>
                      <span className="text-gray-500 ml-1">
                        /{pkg.duration}
                      </span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      Features:
                    </h4>
                    <ul className="space-y-1">
                      {(pkg.features || []).map((feature, index) => (
                        <li
                          key={index}
                          className="text-sm text-gray-600 flex items-center"
                        >
                          <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mr-2"></div>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <div className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      {pkg.activeUsers} users
                    </div>
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-1" />
                      Revenue: ${(pkg.price * pkg.activeUsers).toFixed(2)}
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => openViewModal(pkg)}
                      className="flex-1 bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 flex items-center justify-center"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </button>
                    <button
                      onClick={() => openEditModal(pkg)}
                      className="flex-1 bg-orange-100 text-orange-700 px-3 py-2 rounded-lg hover:bg-orange-200 flex items-center justify-center"
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </button>
                    <button
                      onClick={() => openDeleteModal(pkg)}
                      className="bg-red-100 text-red-700 px-3 py-2 rounded-lg hover:bg-red-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Create Package Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Create New Package
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Package Name
                  </label>
                  <input
                    type="text"
                    value={newPackage.name}
                    onChange={(e) =>
                      setNewPackage((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    placeholder="Enter package name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price
                  </label>
                  <input
                    type="number"
                    value={newPackage.price}
                    onChange={(e) =>
                      setNewPackage((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration
                  </label>
                  <select
                    value={newPackage.duration}
                    onChange={(e) =>
                      setNewPackage((prev) => ({
                        ...prev,
                        duration: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                    <option value="one-time">One-time</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Features
                  </label>
                  {newPackage.features.map((feature, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={feature}
                        onChange={(e) => updateFeature(index, e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        placeholder="Enter feature"
                      />
                      {newPackage.features.length > 1 && (
                        <button
                          onClick={() => removeFeature(index)}
                          className="text-red-600 hover:text-red-800 p-2"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={addFeature}
                    className="text-orange-600 hover:text-orange-800 text-sm flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Feature
                  </button>
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreatePackage}
                  className="flex-1 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700"
                >
                  Create Package
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* View Modal */}
      {viewModalOpen && modalPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <h3 className="text-lg font-semibold">{modalPackage.name}</h3>
              <button
                onClick={closeViewModal}
                className="text-gray-500 hover:text-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 text-sm text-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className="text-3xl font-bold text-gray-900">
                  ${modalPackage.price}
                </div>
                <div className="text-sm text-gray-500">
                  /{modalPackage.duration}
                </div>
              </div>
              <h4 className="font-medium mb-2">Features</h4>
              <ul className="list-disc pl-5 space-y-1 mb-4">
                {modalPackage.features.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
              <div className="flex justify-between text-sm text-gray-500">
                <div>
                  <Users className="w-4 h-4 inline mr-1" />{" "}
                  {modalPackage.activeUsers} users
                </div>
                <div>
                  Revenue: $
                  {(modalPackage.price * modalPackage.activeUsers).toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModalOpen && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <h3 className="text-lg font-semibold">Edit Package</h3>
              <button
                onClick={closeEditModal}
                className="text-gray-500 hover:text-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  className="w-full px-3 py-2 border rounded-lg"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price
                </label>
                <input
                  className="w-full px-3 py-2 border rounded-lg"
                  value={editForm.price}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, price: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration
                </label>
                <select
                  className="w-full px-3 py-2 border rounded-lg"
                  value={editForm.duration}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      duration: e.target.value,
                    }))
                  }
                >
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                  <option value="one-time">One-time</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Features
                </label>
                {editForm.features.map((feature, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      className="flex-1 px-3 py-2 border rounded-lg"
                      value={feature}
                      onChange={(e) => updateEditFeature(index, e.target.value)}
                    />
                    {editForm.features.length > 1 && (
                      <button
                        onClick={() => removeEditFeature(index)}
                        className="text-red-600 p-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={addEditFeature}
                  className="text-orange-600 flex items-center text-sm"
                >
                  <Plus className="w-4 h-4 mr-1" /> Add Feature
                </button>
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  onClick={closeEditModal}
                  className="px-4 py-2 rounded-lg border"
                >
                  Cancel
                </button>
                <button
                  onClick={saveEditPackage}
                  className="px-4 py-2 rounded-lg bg-orange-600 text-white"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModalOpen && packageToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <h3 className="text-lg font-semibold">Confirm Delete</h3>
              <button
                onClick={closeDeleteModal}
                className="text-gray-500 hover:text-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 text-sm text-gray-700">
              <p>
                Are you sure you want to delete{" "}
                <strong>{packageToDelete.name}</strong>?
              </p>
              <div className="mt-6 flex justify-end space-x-2">
                <button
                  onClick={closeDeleteModal}
                  className="px-4 py-2 rounded-lg border"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeletePackage}
                  className="px-4 py-2 rounded-lg bg-red-600 text-white"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PackageManagement;
