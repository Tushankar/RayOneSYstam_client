import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Building2,
  Wrench,
  Home,
  Store,
  Users,
  Download,
  FileText,
  Check,
  ChevronRight,
  Calendar,
  DollarSign,
  Target,
  MapPin,
  UserCheck,
  Calculator,
  Server,
  Wifi,
  Shield,
  Truck,
  Settings,
  Monitor,
  Package,
  Megaphone,
  Scale,
  TrendingUp,
  BookOpen,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";
import StoreSetupForm from "./StoreSetupForm";
import HireExpertForm from "./HireExpertForm";
import { BusinessManualService } from "../../src/services/apiService";
import { useAuth } from "../../src/contexts/AuthContext";

const HireExpertFormWrapper = () => {
  return (
    <div className="w-full max-w-none">
      <HireExpertForm />
    </div>
  );
};

const BusinessSetupGuide = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showStoreSetup, setShowStoreSetup] = useState(false);
  const [showHireExpert, setShowHireExpert] = useState(false);
  const [expandedSections, setExpandedSections] = useState(
    new Set([1, 2, 3, 4, 5, 6, 7, 8, 9])
  );
  // BusinessSetupGuide should only be accessible after payment completion
  const [userStage] = useState("complete");

  const { user, stageValidated } = useAuth();

  // Handle ESC key to close modals and body scroll lock
  useEffect(() => {
    const handleEscapeKey = (event) => {
      if (event.key === "Escape") {
        if (showStoreSetup) {
          setShowStoreSetup(false);
        } else if (showHireExpert) {
          setShowHireExpert(false);
        }
      }
    };

    // Lock body scroll when any modal is open
    if (showStoreSetup || showHireExpert) {
      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", handleEscapeKey);
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
      document.body.style.overflow = "unset";
    };
  }, [showStoreSetup, showHireExpert]);

  // Get business data and response from navigation state (may be absent on cross-browser access)
  const initialBusinessData = location.state?.businessData ?? null;
  const initialGeneratedResponse = location.state?.response ?? null;
  const initialSubmission = location.state?.submission ?? null;

  const [businessDataState, setBusinessDataState] =
    useState(initialBusinessData);
  const [generatedResponseState, setGeneratedResponseState] = useState(
    initialGeneratedResponse
  );
  const [submissionState, setSubmissionState] = useState(initialSubmission);

  // Backwards-compatible aliases for existing render logic
  const businessData = businessDataState;
  const generatedResponse = generatedResponseState;
  const submission = submissionState;

  // Debug logging
  console.log("BusinessSetupGuide - Location state:", location.state);
  console.log(
    "BusinessSetupGuide - Generated response (state):",
    generatedResponseState
  );

  // Function to parse markdown and convert to HTML
  const parseMarkdown = (markdown) => {
    if (!markdown) return "";

    return (
      markdown
        // Headers
        .replace(
          /^### (.*$)/gim,
          '<h3 class="text-lg font-bold text-gray-900 mt-6 mb-2">$1</h3>'
        )
        .replace(
          /^## (.*$)/gim,
          '<h2 class="text-xl font-bold text-gray-900 mt-8 mb-3">$1</h2>'
        )
        .replace(
          /^# (.*$)/gim,
          '<h1 class="text-2xl font-bold text-gray-900 mt-10 mb-4">$1</h1>'
        )

        // Bold text
        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')

        // Italic text
        .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')

        // Lists
        .replace(/^\- (.*$)/gim, '<li class="ml-4 mb-1">• $1</li>')
        .replace(/^\d+\. (.*$)/gim, '<li class="ml-4 mb-1">$1</li>')

        // Code blocks (simple)
        .replace(
          /```([\s\S]*?)```/g,
          '<pre class="bg-gray-100 p-3 rounded my-3 overflow-x-auto"><code>$1</code></pre>'
        )

        // Inline code
        .replace(
          /`([^`]+)`/g,
          '<code class="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono">$1</code>'
        )

        // Line breaks
        .replace(/\n\n/g, '</p><p class="mb-3">')
        .replace(/\n/g, "<br>")

        // Wrap in paragraph tags
        .replace(/^/, '<p class="mb-3">')
        .replace(/$/, "</p>")
    );
  };

  // Helper function to parse and render structured manual data
  const renderStructuredContent = (section) => {
    if (!generatedResponse) return null;

    let sectionData;
    try {
      // Parse the response if it's a string, otherwise use it directly
      const parsedResponse =
        typeof generatedResponse === "string"
          ? JSON.parse(generatedResponse)
          : generatedResponse;

      // Navigate to the content object first
      const contentData = parsedResponse.content || parsedResponse;

      switch (section) {
        case "business":
          sectionData = contentData.businessSetup;
          break;
        case "equipment":
          sectionData = contentData.equipmentInfrastructure;
          break;
        case "hr":
          sectionData = contentData.hrStaffing;
          break;
        case "financial":
          sectionData = contentData.financialPlanning;
          break;
        case "inventory":
          sectionData = contentData.inventorySupply;
          break;
        case "marketing":
          sectionData = contentData.marketingStrategy;
          break;
        case "compliance":
          sectionData = contentData.complianceLegal;
          break;
        case "partnership":
          sectionData = contentData.partnershipCommunity;
          break;
        case "scalability":
          sectionData = contentData.scalabilityPlan;
          break;
        default:
          return null;
      }
    } catch (error) {
      console.error("Error parsing manual response:", error);
      return (
        <div className="text-red-600 bg-red-50 p-4 rounded-lg">
          <p>Error parsing manual data: {error.message}</p>
        </div>
      );
    }

    if (!sectionData) {
      return (
        <div className="text-gray-600 bg-gray-50 p-4 rounded-lg">
          <p>No data available for this section yet.</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {Object.entries(sectionData).map(([key, value], index) => (
          <div
            key={key}
            className="mb-6 bg-gray-50 rounded-lg p-4 border-l-4 border-blue-500"
          >
            <h4 className="text-lg font-bold mb-3 text-gray-900 flex items-center">
              <span className="bg-blue-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs mr-3">
                {index + 1}
              </span>
              {key
                .replace(/([A-Z])/g, " $1")
                .replace(/^./, (str) => str.toUpperCase())}
            </h4>
            <div className="space-y-3 ml-10">{renderValue(value)}</div>
          </div>
        ))}
      </div>
    );
  };

  // Helper function to render different types of values
  const renderValue = (value) => {
    if (typeof value === "string") {
      return (
        <div className="bg-white rounded-lg p-3 border border-gray-200">
          <p className="text-gray-700 text-sm">{value}</p>
        </div>
      );
    } else if (Array.isArray(value)) {
      return (
        <div className="bg-white rounded-lg p-3 border border-gray-200">
          <ul className="list-disc pl-4 space-y-1">
            {value.map((item, idx) => (
              <li key={idx} className="text-gray-700 text-sm">
                {item}
              </li>
            ))}
          </ul>
        </div>
      );
    } else if (typeof value === "object" && value !== null) {
      return (
        <div className="space-y-2">
          {Object.entries(value).map(([subKey, subValue]) => (
            <div
              key={subKey}
              className="bg-white rounded-lg p-3 border border-gray-200"
            >
              <h5 className="font-semibold text-gray-900 mb-1 text-sm">
                •{" "}
                {subKey
                  .replace(/([A-Z])/g, " $1")
                  .replace(/^./, (str) => str.toUpperCase())}
              </h5>
              {typeof subValue === "string" ? (
                <p className="text-gray-700 text-sm">{subValue}</p>
              ) : Array.isArray(subValue) ? (
                <ul className="list-disc pl-4 space-y-1">
                  {subValue.map((item, idx) => (
                    <li key={idx} className="text-gray-700 text-sm">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-gray-700 text-sm">
                  {renderValue(subValue)}
                </div>
              )}
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const [activeTab, setActiveTab] = useState(
    generatedResponseState ? "generated" : "business"
  );
  const [isLoading, setIsLoading] = useState(!generatedResponseState);
  // Google Docs export UI state
  const [showGoogleDocsModal, setShowGoogleDocsModal] = useState(false);
  const [googleDocsCopied, setGoogleDocsCopied] = useState(false);

  // Handle case where user navigates directly to this page or refreshes
  useEffect(() => {
    // Try to initialize from either navigation state (quick) or server (fallback)
    const init = async () => {
      console.log("BusinessSetupGuide init:", {
        hasLocationState: !!location.state,
        hasInitialResponse: !!initialGeneratedResponse,
        hasInitialBusinessData: !!initialBusinessData,
        userId: user?.uid,
      });

      // If we already have data from navigation state, use it
      if (initialGeneratedResponse || initialBusinessData) {
        setIsLoading(false);
        return;
      }

      // No navigation state; if auth hasn't finished initializing yet, wait
      if (!stageValidated) {
        // auth still initializing; wait for next effect run
        return;
      }

      // No navigation state; if user is signed in, try fetching latest response/submission from server
      if (user?.uid) {
        try {
          setIsLoading(true);

          // First check if we have a stored manual from the auth context
          const storedManual = sessionStorage.getItem("latest_business_manual");
          if (storedManual) {
            try {
              const manualData = JSON.parse(storedManual);
              console.log(
                "BusinessSetupGuide: Found stored manual:",
                manualData
              );

              // Try to get the submission data
              let submissionData = null;
              if (manualData.submissionId) {
                try {
                  const subRes = await BusinessManualService.getSubmissionById(
                    manualData.submissionId
                  );
                  if (subRes && subRes.success) {
                    submissionData = subRes.submission || subRes.data;
                  }
                } catch (e) {
                  console.warn("Could not fetch submission:", e);
                }
              }

              // Set the state with the stored manual data
              setGeneratedResponseState(manualData.content || manualData);
              setBusinessDataState(submissionData || manualData);
              setSubmissionState(
                submissionData || { id: manualData.submissionId }
              );
              setIsLoading(false);
              return;
            } catch (e) {
              console.warn("Could not parse stored manual:", e);
              sessionStorage.removeItem("latest_business_manual");
            }
          }

          console.log(
            "BusinessSetupGuide: fetching user responses for",
            user.uid
          );
          const resp = await BusinessManualService.getUserResponses(
            user.uid,
            1
          );
          console.log("BusinessSetupGuide: getUserResponses result:", resp);

          const list =
            resp && resp.success ? resp.responses || resp.data : null;

          if (Array.isArray(list) && list.length > 0) {
            const latest = list[0];
            const content =
              latest.content || latest.response || latest.data || null;
            setGeneratedResponseState(content);
            setSubmissionState(
              { id: latest.submissionId || latest.id } || null
            );

            // Store for future use
            sessionStorage.setItem(
              "latest_business_manual",
              JSON.stringify(latest)
            );

            // Fetch submission to get original businessData if possible
            if (latest.submissionId || latest.submissionId === 0) {
              try {
                const subId = latest.submissionId || latest.id;
                console.log(
                  "BusinessSetupGuide: fetching submission by id",
                  subId
                );
                const subRes = await BusinessManualService.getSubmissionById(
                  subId
                );
                console.log(
                  "BusinessSetupGuide: getSubmissionById result:",
                  subRes
                );
                if (subRes && subRes.success) {
                  setBusinessDataState(
                    subRes.submission || subRes.data || null
                  );
                }
              } catch (e) {
                console.warn("Could not fetch submission by id", e);
              }
            }

            setIsLoading(false);
            return;
          }

          // Fallback: maybe responses endpoint returned empty; try submissions then response by submission id
          console.log(
            "BusinessSetupGuide: no responses found; trying submissions fallback for",
            user.uid
          );
          const subListRes = await BusinessManualService.getUserSubmissions(
            user.uid,
            1
          );
          console.log(
            "BusinessSetupGuide: getUserSubmissions result:",
            subListRes
          );
          const subs =
            subListRes && subListRes.success
              ? subListRes.submissions || subListRes.data
              : null;
          if (Array.isArray(subs) && subs.length > 0) {
            const latestSub = subs[0];
            const subId = latestSub.id || latestSub.submissionId;
            setSubmissionState(latestSub);
            // Try fetching response for that submission
            try {
              const respBySub =
                await BusinessManualService.getResponseBySubmissionId(subId);
              console.log(
                "BusinessSetupGuide: getResponseBySubmissionId result:",
                respBySub
              );
              if (respBySub && respBySub.success && respBySub.response) {
                setGeneratedResponseState(
                  respBySub.response ||
                    respBySub.data ||
                    respBySub.content ||
                    null
                );
              } else if (respBySub && respBySub.success && respBySub.data) {
                setGeneratedResponseState(
                  respBySub.data.content || respBySub.data.response || null
                );
              }
            } catch (e) {
              console.warn("Could not fetch response by submission id", e);
            }

            // use the submission data as businessData if nothing else
            setBusinessDataState(latestSub);
            setIsLoading(false);
            return;
          }

          // No stored responses or submissions found
          console.log(
            "No persisted manual found for user, redirecting to generator"
          );
          navigate("/dashboard/business-manual");
        } catch (e) {
          console.warn("Error fetching persisted manual:", e);
          navigate("/dashboard/business-manual");
        }
      } else {
        // Not signed in and no state -> redirect to generator
        navigate("/dashboard/business-manual");
      }
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, location.state, navigate]);

  const handleBackToDashboard = () => {
    navigate("/dashboard/business-manual");
  };

  const handleStoreSetupClick = () => {
    setShowStoreSetup(true);
    setShowHireExpert(false);
  };

  const handleCloseStoreSetup = () => {
    setShowStoreSetup(false);
  };

  const handleHireExpertClick = () => {
    setShowHireExpert(true);
    setShowStoreSetup(false);
  };

  const handleCloseHireExpert = () => {
    setShowHireExpert(false);
  };

  // Export functionality
  const handleExportPDF = async () => {
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();

      // Add title
      doc.setFontSize(20);
      doc.text("Business Setup Guide", 20, 30);

      // Add business overview
      doc.setFontSize(14);
      doc.text("Business Overview", 20, 50);
      doc.setFontSize(10);

      let yPosition = 60;
      const lineHeight = 6;

      if (businessData) {
        doc.text(
          `Business Niche: ${businessData.businessNiche || "N/A"}`,
          20,
          yPosition
        );
        yPosition += lineHeight;
        doc.text(`Location: ${businessData.location || "N/A"}`, 20, yPosition);
        yPosition += lineHeight;
        doc.text(
          `Target Age Group: ${
            businessData.targetAgeGroup
              ? `${businessData.targetAgeGroup[0]}-${businessData.targetAgeGroup[1]} years`
              : "N/A"
          }`,
          20,
          yPosition
        );
        yPosition += lineHeight;
        doc.text(
          `Budget Range: ${
            businessData.budgetRange
              ? `$${businessData.budgetRange[0]?.toLocaleString()} - $${businessData.budgetRange[1]?.toLocaleString()}`
              : "N/A"
          }`,
          20,
          yPosition
        );
        yPosition += lineHeight;
        doc.text(
          `Revenue Goal: ${
            businessData.annualRevenueGoal
              ? `$${businessData.annualRevenueGoal.toLocaleString()}`
              : "N/A"
          }`,
          20,
          yPosition
        );
        yPosition += lineHeight;
        doc.text(
          `Store Type: ${businessData.storeType || "N/A"}`,
          20,
          yPosition
        );
      }

      // Add generated content if available
      if (generatedResponse) {
        try {
          const parsedResponse =
            typeof generatedResponse === "string"
              ? JSON.parse(generatedResponse)
              : generatedResponse;
          const contentData = parsedResponse.content || parsedResponse;

          yPosition += 20;
          doc.setFontSize(14);
          doc.text("AI-Generated Business Manual", 20, yPosition);
          yPosition += 10;

          // Add executive summary if available
          if (contentData.executiveSummary) {
            doc.setFontSize(12);
            doc.text("Executive Summary", 20, yPosition);
            yPosition += 8;
            doc.setFontSize(10);
            const summaryText =
              contentData.executiveSummary.overview || "No summary available";
            const splitText = doc.splitTextToSize(summaryText, 170);
            doc.text(splitText, 20, yPosition);
            yPosition += splitText.length * 4;
          }
        } catch (e) {
          console.warn("Error adding generated content to PDF:", e);
        }
      }

      doc.save("business-setup-guide.pdf");
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Error generating PDF. Please try again.");
    }
  };

  const handleExportDOCX = async () => {
    try {
      const { Document, Packer, Paragraph, TextRun, HeadingLevel } =
        await import("docx");

      const children = [
        new Paragraph({
          text: "Business Setup Guide",
          heading: HeadingLevel.TITLE,
        }),
        new Paragraph({
          text: "Business Overview",
          heading: HeadingLevel.HEADING_1,
        }),
      ];

      if (businessData) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: "Business Niche: ", bold: true }),
              new TextRun(businessData.businessNiche || "N/A"),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Location: ", bold: true }),
              new TextRun(businessData.location || "N/A"),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Target Age Group: ", bold: true }),
              new TextRun(
                businessData.targetAgeGroup
                  ? `${businessData.targetAgeGroup[0]}-${businessData.targetAgeGroup[1]} years`
                  : "N/A"
              ),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Budget Range: ", bold: true }),
              new TextRun(
                businessData.budgetRange
                  ? `$${businessData.budgetRange[0]?.toLocaleString()} - $${businessData.budgetRange[1]?.toLocaleString()}`
                  : "N/A"
              ),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Revenue Goal: ", bold: true }),
              new TextRun(
                businessData.annualRevenueGoal
                  ? `$${businessData.annualRevenueGoal.toLocaleString()}`
                  : "N/A"
              ),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Store Type: ", bold: true }),
              new TextRun(businessData.storeType || "N/A"),
            ],
          })
        );
      }

      if (generatedResponse) {
        try {
          const parsedResponse =
            typeof generatedResponse === "string"
              ? JSON.parse(generatedResponse)
              : generatedResponse;
          const contentData = parsedResponse.content || parsedResponse;

          children.push(
            new Paragraph({
              text: "AI-Generated Business Manual",
              heading: HeadingLevel.HEADING_1,
            })
          );

          if (contentData.executiveSummary) {
            children.push(
              new Paragraph({
                text: "Executive Summary",
                heading: HeadingLevel.HEADING_2,
              }),
              new Paragraph({
                text:
                  contentData.executiveSummary.overview ||
                  "No summary available",
              })
            );
          }
        } catch (e) {
          console.warn("Error adding generated content to DOCX:", e);
        }
      }

      const doc = new Document({
        sections: [
          {
            properties: {},
            children: children,
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "business-setup-guide.docx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error generating DOCX:", error);
      alert("Error generating DOCX. Please try again.");
    }
  };

  const handleExportGoogleDocs = async () => {
    try {
      // Build HTML and plain-text versions of the content to paste into Google Docs
      let plain = "Business Setup Guide\n\n";
      let html = "<div><h1>Business Setup Guide</h1>";
      html += "<h2>Business Overview</h2>";

      if (businessData) {
        const niche = businessData.businessNiche || "N/A";
        const locationStr = businessData.location || "N/A";
        const target = businessData.targetAgeGroup
          ? `${businessData.targetAgeGroup[0]}-${businessData.targetAgeGroup[1]} years`
          : "N/A";
        const budget = businessData.budgetRange
          ? `$${businessData.budgetRange[0]?.toLocaleString()} - $${businessData.budgetRange[1]?.toLocaleString()}`
          : "N/A";
        const revenue = businessData.annualRevenueGoal
          ? `$${businessData.annualRevenueGoal.toLocaleString()}`
          : "N/A";
        const storeType = businessData.storeType || "N/A";

        plain += `Business Niche: ${niche}\n`;
        plain += `Location: ${locationStr}\n`;
        plain += `Target Age Group: ${target}\n`;
        plain += `Budget Range: ${budget}\n`;
        plain += `Revenue Goal: ${revenue}\n`;
        plain += `Store Type: ${storeType}\n`;

        html += `<p><strong>Business Niche:</strong> ${niche}</p>`;
        html += `<p><strong>Location:</strong> ${locationStr}</p>`;
        html += `<p><strong>Target Age Group:</strong> ${target}</p>`;
        html += `<p><strong>Budget Range:</strong> ${budget}</p>`;
        html += `<p><strong>Revenue Goal:</strong> ${revenue}</p>`;
        html += `<p><strong>Store Type:</strong> ${storeType}</p>`;
      }

      if (generatedResponse) {
        try {
          const parsedResponse =
            typeof generatedResponse === "string"
              ? JSON.parse(generatedResponse)
              : generatedResponse;
          const contentData = parsedResponse.content || parsedResponse;

          plain += "\nAI-Generated Business Manual\n";
          html += "<h2>AI-Generated Business Manual</h2>";

          if (contentData.executiveSummary) {
            const summary =
              contentData.executiveSummary.overview || "No summary available";
            plain += `\nExecutive Summary\n${summary}\n`;
            html += `<h3>Executive Summary</h3><p>${summary}</p>`;
          }
        } catch (e) {
          console.warn("Error building generated content for Google Docs:", e);
        }
      }

      html += "</div>";

      // Try to write rich HTML to the clipboard (so paste into Google Docs preserves formatting).
      const copyToClipboard = async () => {
        // Modern clipboard with HTML support
        if (navigator.clipboard && window.ClipboardItem) {
          try {
            const blobHtml = new Blob([html], { type: "text/html" });
            const blobPlain = new Blob([plain], { type: "text/plain" });
            const item = new ClipboardItem({
              "text/html": blobHtml,
              "text/plain": blobPlain,
            });
            await navigator.clipboard.write([item]);
            return true;
          } catch (e) {
            // fall through to writeText fallback
            console.warn(
              "Clipboard HTML write failed, falling back to plain text:",
              e
            );
          }
        }

        // Fallback: navigator.clipboard.writeText
        if (navigator.clipboard && navigator.clipboard.writeText) {
          try {
            await navigator.clipboard.writeText(plain);
            return true;
          } catch (e) {
            console.warn("Clipboard writeText failed:", e);
          }
        }

        // Final fallback for older browsers: create a temporary textarea and use execCommand
        try {
          const textarea = document.createElement("textarea");
          textarea.value = plain;
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand("copy");
          document.body.removeChild(textarea);
          return true;
        } catch (e) {
          console.warn("Fallback copy failed:", e);
          return false;
        }
      };

      const copied = await copyToClipboard();

      // Open a new Google Doc in a new tab — docs.new is a short, fast redirect to create a new document
      const newDocUrl = "https://docs.new";
      window.open(newDocUrl, "_blank");

      // Show modal instructing user to paste and provide a retry copy button
      setGoogleDocsCopied(!!copied);
      setShowGoogleDocsModal(true);
    } catch (error) {
      console.error("Error creating Google Docs:", error);
      alert("Error creating Google Doc. Please try again.");
    }
  };

  // Helper to retry copying the same content (used by modal)
  const retryCopyForGoogleDocs = async () => {
    try {
      // Rebuild plain/html content (duplicate of handler logic but minimal)
      let plain = "Business Setup Guide\n\n";
      let html = "<div><h1>Business Setup Guide</h1>";

      if (businessData) {
        const niche = businessData.businessNiche || "N/A";
        const locationStr = businessData.location || "N/A";
        const target = businessData.targetAgeGroup
          ? `${businessData.targetAgeGroup[0]}-${businessData.targetAgeGroup[1]} years`
          : "N/A";
        const budget = businessData.budgetRange
          ? `$${businessData.budgetRange[0]?.toLocaleString()} - $${businessData.budgetRange[1]?.toLocaleString()}`
          : "N/A";
        const revenue = businessData.annualRevenueGoal
          ? `$${businessData.annualRevenueGoal.toLocaleString()}`
          : "N/A";
        const storeType = businessData.storeType || "N/A";

        plain += `Business Niche: ${niche}\n`;
        plain += `Location: ${locationStr}\n`;
        plain += `Target Age Group: ${target}\n`;
        plain += `Budget Range: ${budget}\n`;
        plain += `Revenue Goal: ${revenue}\n`;
        plain += `Store Type: ${storeType}\n`;

        html += `<p><strong>Business Niche:</strong> ${niche}</p>`;
        html += `<p><strong>Location:</strong> ${locationStr}</p>`;
        html += `<p><strong>Target Age Group:</strong> ${target}</p>`;
        html += `<p><strong>Budget Range:</strong> ${budget}</p>`;
        html += `<p><strong>Revenue Goal:</strong> ${revenue}</p>`;
        html += `<p><strong>Store Type:</strong> ${storeType}</p>`;
      }

      if (generatedResponse) {
        try {
          const parsedResponse =
            typeof generatedResponse === "string"
              ? JSON.parse(generatedResponse)
              : generatedResponse;
          const contentData = parsedResponse.content || parsedResponse;
          if (contentData.executiveSummary) {
            const summary =
              contentData.executiveSummary.overview || "No summary available";
            plain += `\nExecutive Summary\n${summary}\n`;
            html += `<h3>Executive Summary</h3><p>${summary}</p>`;
          }
        } catch (e) {
          console.warn(
            "Error building generated content for Google Docs retry:",
            e
          );
        }
      }

      html += "</div>";

      // copy attempt (same as handler)
      if (navigator.clipboard && window.ClipboardItem) {
        try {
          const blobHtml = new Blob([html], { type: "text/html" });
          const blobPlain = new Blob([plain], { type: "text/plain" });
          const item = new ClipboardItem({
            "text/html": blobHtml,
            "text/plain": blobPlain,
          });
          await navigator.clipboard.write([item]);
          setGoogleDocsCopied(true);
          return;
        } catch (e) {
          console.warn(
            "Retry: Clipboard HTML write failed, falling back to plain text:",
            e
          );
        }
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(plain);
          setGoogleDocsCopied(true);
          return;
        } catch (e) {
          console.warn("Retry: Clipboard writeText failed:", e);
        }
      }

      try {
        const textarea = document.createElement("textarea");
        textarea.value = plain;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        setGoogleDocsCopied(true);
        return;
      } catch (e) {
        console.warn("Retry: Fallback copy failed:", e);
      }

      setGoogleDocsCopied(false);
    } catch (e) {
      console.error("Retry copy error:", e);
      setGoogleDocsCopied(false);
    }
  };

  // Get current tab color theme
  const getTabColor = () => {
    switch (activeTab) {
      case "generated":
        return "green";
      case "business":
        return "blue";
      case "equipment":
        return "orange";
      case "hr":
        return "green";
      case "financial":
        return "purple";
      case "inventory":
        return "cyan";
      case "marketing":
        return "pink";
      case "compliance":
        return "red";
      case "partnership":
        return "teal";
      case "scalability":
        return "indigo";
      default:
        return "blue";
    }
  };

  const toggleSection = (sectionId) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  return (
    <>
      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
        .modal-open {
          overflow: hidden;
        }
      `}</style>
      <div className="min-h-screen bg-gray-50 flex">
        <Sidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          activeItem="Business Setup Guide"
          userStage={userStage}
        />

        <div className="flex-1 lg:ml-64">
          <Header
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            title="Business Setup Guide"
          />

          <div className="bg-white min-h-screen">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
              <div className="px-4 py-4">
                <div className="flex items-center max-w-7xl mx-auto">
                  <button
                    onClick={handleBackToDashboard}
                    className="flex items-center text-gray-700 hover:text-blue-600 transition-colors mr-3"
                  >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                  </button>
                  <div>
                    <h1 className="text-xl font-bold text-gray-900">
                      GPT-Powered Manual Preview
                    </h1>
                    <p className="text-gray-600 text-sm">
                      Comprehensive business setup guide tailored for your needs
                    </p>
                  </div>
                </div>
              </div>

              {/* Tab Navigation */}
              <div className="border-t border-gray-200 px-4 bg-gray-50">
                <div className="max-w-7xl mx-auto flex overflow-x-auto">
                  {generatedResponse && (
                    <button
                      onClick={() => setActiveTab("generated")}
                      className={`flex items-center px-4 py-3 border-b-4 transition-all duration-200 ${
                        activeTab === "generated"
                          ? "border-green-600 text-green-700 bg-green-50 font-semibold shadow-sm"
                          : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                      }`}
                    >
                      <BookOpen
                        className={`w-4 h-4 mr-2 ${
                          activeTab === "generated"
                            ? "text-green-600"
                            : "text-gray-500"
                        }`}
                      />
                      <span className="text-sm">Your Manual</span>
                    </button>
                  )}
                  <button
                    onClick={() => setActiveTab("business")}
                    className={`flex items-center px-4 py-3 border-b-4 transition-all duration-200 ${
                      activeTab === "business"
                        ? "border-blue-600 text-blue-700 bg-blue-50 font-semibold shadow-sm"
                        : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    <Building2
                      className={`w-4 h-4 mr-2 ${
                        activeTab === "business"
                          ? "text-blue-600"
                          : "text-gray-500"
                      }`}
                    />
                    <span className="text-sm">Business Setup</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("equipment")}
                    className={`flex items-center px-4 py-3 border-b-4 transition-all duration-200 ${
                      activeTab === "equipment"
                        ? "border-orange-600 text-orange-700 bg-orange-50 font-semibold shadow-sm"
                        : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    <Wrench
                      className={`w-4 h-4 mr-2 ${
                        activeTab === "equipment"
                          ? "text-orange-600"
                          : "text-gray-500"
                      }`}
                    />
                    <span className="text-sm">Equipment & Infrastructure</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("hr")}
                    className={`flex items-center px-4 py-3 border-b-4 transition-all duration-200 ${
                      activeTab === "hr"
                        ? "border-green-600 text-green-700 bg-green-50 font-semibold shadow-sm"
                        : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    <UserCheck
                      className={`w-4 h-4 mr-2 ${
                        activeTab === "hr" ? "text-green-600" : "text-gray-500"
                      }`}
                    />
                    <span className="text-sm">HR & Staffing</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("financial")}
                    className={`flex items-center px-4 py-3 border-b-4 transition-all duration-200 ${
                      activeTab === "financial"
                        ? "border-purple-600 text-purple-700 bg-purple-50 font-semibold shadow-sm"
                        : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    <Calculator
                      className={`w-4 h-4 mr-2 ${
                        activeTab === "financial"
                          ? "text-purple-600"
                          : "text-gray-500"
                      }`}
                    />
                    <span className="text-sm">Financial Planning</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("inventory")}
                    className={`flex items-center px-4 py-3 border-b-4 transition-all duration-200 ${
                      activeTab === "inventory"
                        ? "border-cyan-600 text-cyan-700 bg-cyan-50 font-semibold shadow-sm"
                        : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    <Package
                      className={`w-4 h-4 mr-2 ${
                        activeTab === "inventory"
                          ? "text-cyan-600"
                          : "text-gray-500"
                      }`}
                    />
                    <span className="text-sm">Inventory & Supply Chain</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("marketing")}
                    className={`flex items-center px-4 py-3 border-b-4 transition-all duration-200 ${
                      activeTab === "marketing"
                        ? "border-pink-600 text-pink-700 bg-pink-50 font-semibold shadow-sm"
                        : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    <Megaphone
                      className={`w-4 h-4 mr-2 ${
                        activeTab === "marketing"
                          ? "text-pink-600"
                          : "text-gray-500"
                      }`}
                    />
                    <span className="text-sm">Marketing Strategy</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("compliance")}
                    className={`flex items-center px-4 py-3 border-b-4 transition-all duration-200 ${
                      activeTab === "compliance"
                        ? "border-red-600 text-red-700 bg-red-50 font-semibold shadow-sm"
                        : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    <Scale
                      className={`w-4 h-4 mr-2 ${
                        activeTab === "compliance"
                          ? "text-red-600"
                          : "text-gray-500"
                      }`}
                    />
                    <span className="text-sm">Compliance & Legal</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("partnership")}
                    className={`flex items-center px-4 py-3 border-b-4 transition-all duration-200 ${
                      activeTab === "partnership"
                        ? "border-teal-600 text-teal-700 bg-teal-50 font-semibold shadow-sm"
                        : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    <Users
                      className={`w-4 h-4 mr-2 ${
                        activeTab === "partnership"
                          ? "text-teal-600"
                          : "text-gray-500"
                      }`}
                    />
                    <span className="text-sm">Partnership & Community</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("scalability")}
                    className={`flex items-center px-4 py-3 border-b-4 transition-all duration-200 ${
                      activeTab === "scalability"
                        ? "border-indigo-600 text-indigo-700 bg-indigo-50 font-semibold shadow-sm"
                        : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    <TrendingUp
                      className={`w-4 h-4 mr-2 ${
                        activeTab === "scalability"
                          ? "text-indigo-600"
                          : "text-gray-500"
                      }`}
                    />
                    <span className="text-sm">Scalability Plan</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 py-6">
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Main Content Area */}
                <div className="lg:col-span-3 space-y-6">
                  {/* Business Info Summary */}
                  <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-4">
                      Business Overview
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center mb-2">
                          <Building2 className="w-4 h-4 text-blue-600 mr-2" />
                          <span className="text-sm font-medium text-gray-700">
                            Business Niche
                          </span>
                        </div>
                        <p className="text-gray-900">
                          {businessData?.businessNiche || "No data available"}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center mb-2">
                          <MapPin className="w-4 h-4 text-green-600 mr-2" />
                          <span className="text-sm font-medium text-gray-700">
                            Location
                          </span>
                        </div>
                        <p className="text-gray-900">
                          {businessData?.location || "No data available"}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center mb-2">
                          <Target className="w-4 h-4 text-purple-600 mr-2" />
                          <span className="text-sm font-medium text-gray-700">
                            Target Age Group
                          </span>
                        </div>
                        <p className="text-gray-900">
                          {businessData?.targetAgeGroup
                            ? `${businessData.targetAgeGroup[0]}-${businessData.targetAgeGroup[1]} years`
                            : "No data available"}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center mb-2">
                          <DollarSign className="w-4 h-4 text-orange-600 mr-2" />
                          <span className="text-sm font-medium text-gray-700">
                            Budget Range
                          </span>
                        </div>
                        <p className="text-gray-900">
                          {businessData?.budgetRange
                            ? `$${businessData.budgetRange[0]?.toLocaleString()} - $${businessData.budgetRange[1]?.toLocaleString()}`
                            : "No data available"}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center mb-2">
                          <TrendingUp className="w-4 h-4 text-indigo-600 mr-2" />
                          <span className="text-sm font-medium text-gray-700">
                            Revenue Goal
                          </span>
                        </div>
                        <p className="text-gray-900">
                          {businessData?.annualRevenueGoal
                            ? `$${businessData.annualRevenueGoal.toLocaleString()}`
                            : "No data available"}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center mb-2">
                          <Store className="w-4 h-4 text-teal-600 mr-2" />
                          <span className="text-sm font-medium text-gray-700">
                            Store Type
                          </span>
                        </div>
                        <p className="text-gray-900">
                          {businessData?.storeType || "No data available"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Tab Content */}
                  <div className="bg-white rounded-lg shadow-lg border border-gray-200">
                    <div className="p-6">
                      {/* Generated Response Tab - Loading */}
                      {activeTab === "generated" && isLoading && (
                        <div className="mb-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                          <h3 className="text-xl font-bold text-gray-900 mb-4">
                            Loading Your Business Manual
                          </h3>
                          <div className="text-center py-8">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                            <p className="text-gray-700 text-lg mb-2">
                              Preparing your personalized business manual...
                            </p>
                            <p className="text-gray-600 text-sm">
                              This will only take a moment.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Generated Response Tab */}
                      {activeTab === "generated" &&
                        !isLoading &&
                        generatedResponse && (
                          <div className="mb-6 p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">
                              Your AI-Generated Business Manual
                            </h3>
                            <div className="bg-white p-6 rounded-lg border border-green-200 shadow-sm">
                              {(() => {
                                try {
                                  const parsedResponse =
                                    typeof generatedResponse === "string"
                                      ? JSON.parse(generatedResponse)
                                      : generatedResponse;

                                  const contentData =
                                    parsedResponse.content || parsedResponse;

                                  return (
                                    <div className="space-y-8">
                                      {/* Executive Summary */}
                                      {contentData.executiveSummary && (
                                        <div className="border-b border-gray-200 pb-6">
                                          <h4 className="text-lg font-bold text-gray-900 mb-4">
                                            Executive Summary
                                          </h4>
                                          <div className="bg-blue-50 p-4 rounded-lg">
                                            <p className="text-gray-700 mb-3">
                                              {
                                                contentData.executiveSummary
                                                  .overview
                                              }
                                            </p>
                                            {contentData.executiveSummary
                                              .keyObjectives && (
                                              <div className="mt-4">
                                                <h5 className="font-semibold text-gray-900 mb-2">
                                                  Key Objectives:
                                                </h5>
                                                <ul className="list-disc pl-5 space-y-1">
                                                  {contentData.executiveSummary.keyObjectives.map(
                                                    (objective, idx) => (
                                                      <li
                                                        key={idx}
                                                        className="text-gray-700 text-sm"
                                                      >
                                                        {objective}
                                                      </li>
                                                    )
                                                  )}
                                                </ul>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      )}

                                      {/* KPI Dashboard */}
                                      {contentData.kpiDashboard && (
                                        <div className="border-b border-gray-200 pb-6">
                                          <h4 className="text-lg font-bold text-gray-900 mb-4">
                                            KPI Dashboard
                                          </h4>
                                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            {Object.entries(
                                              contentData.kpiDashboard
                                            ).map(([category, metrics]) => (
                                              <div
                                                key={category}
                                                className="bg-gray-50 p-4 rounded-lg"
                                              >
                                                <h5 className="font-semibold text-gray-900 mb-3 capitalize">
                                                  {category}
                                                </h5>
                                                <div className="space-y-2">
                                                  {Object.entries(metrics).map(
                                                    ([metric, value]) => (
                                                      <div
                                                        key={metric}
                                                        className="text-sm"
                                                      >
                                                        <span className="font-medium text-gray-700">
                                                          {metric
                                                            .replace(
                                                              /([A-Z])/g,
                                                              " $1"
                                                            )
                                                            .replace(
                                                              /^./,
                                                              (str) =>
                                                                str.toUpperCase()
                                                            )}
                                                          :
                                                        </span>
                                                        <span className="text-gray-600 ml-2">
                                                          {value}
                                                        </span>
                                                      </div>
                                                    )
                                                  )}
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {/* Section Tabs */}
                                      <div className="text-center">
                                        <p className="text-gray-600 mb-4">
                                          Use the tabs above to explore
                                          different sections of your business
                                          manual in detail.
                                        </p>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                                          <div className="bg-blue-100 p-2 rounded">
                                            Business Setup
                                          </div>
                                          <div className="bg-purple-100 p-2 rounded">
                                            Equipment & Infrastructure
                                          </div>
                                          <div className="bg-green-100 p-2 rounded">
                                            HR & Staffing
                                          </div>
                                          <div className="bg-yellow-100 p-2 rounded">
                                            Financial Planning
                                          </div>
                                          <div className="bg-red-100 p-2 rounded">
                                            Marketing Strategy
                                          </div>
                                          <div className="bg-indigo-100 p-2 rounded">
                                            Compliance & Legal
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                } catch (error) {
                                  console.error(
                                    "Error rendering business manual:",
                                    error
                                  );
                                  return (
                                    <div className="text-red-600 bg-red-50 p-4 rounded-lg">
                                      <h4 className="font-bold mb-2">
                                        Error displaying business manual
                                      </h4>
                                      <p className="text-sm mb-3">
                                        There was an error parsing your business
                                        manual data.
                                      </p>
                                      <details className="text-xs">
                                        <summary className="cursor-pointer font-medium">
                                          Technical Details
                                        </summary>
                                        <pre className="mt-2 bg-red-100 p-2 rounded overflow-x-auto">
                                          {error.message}
                                        </pre>
                                      </details>
                                    </div>
                                  );
                                }
                              })()}
                            </div>
                            <div className="mt-6 pt-4 border-t border-green-200 flex justify-between items-center">
                              <p className="text-green-800 text-sm">
                                ✅ Generated on{" "}
                                {new Date().toLocaleDateString()} at{" "}
                                {new Date().toLocaleTimeString()}
                              </p>
                              <button
                                onClick={() =>
                                  navigate("/dashboard/business-manual")
                                }
                                className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-orange-600 transition-colors"
                              >
                                Generate New Manual
                              </button>
                            </div>
                          </div>
                        )}

                      {/* Generated Response Tab - No Response */}
                      {activeTab === "generated" &&
                        !isLoading &&
                        !generatedResponse && (
                          <div className="mb-6 p-6 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">
                              Business Manual Generation
                            </h3>
                            <div className="text-center py-8">
                              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <BookOpen className="w-8 h-8 text-yellow-600" />
                              </div>
                              <p className="text-gray-700 text-lg mb-4">
                                Your business manual is being generated...
                              </p>
                              <p className="text-gray-600 text-sm mb-6">
                                Please wait while we create your personalized
                                business manual. This may take a few moments.
                              </p>
                              <div className="flex justify-center space-x-4">
                                <button
                                  onClick={() =>
                                    navigate("/dashboard/business-manual")
                                  }
                                  className="bg-orange-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
                                >
                                  Back to Generator
                                </button>
                                <button
                                  onClick={() => window.location.reload()}
                                  className="bg-gray-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
                                >
                                  Refresh Page
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                      {/* Business Tab */}
                      {activeTab === "business" && (
                        <div>
                          {renderStructuredContent("business") || (
                            <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                              <h3 className="text-lg font-bold text-gray-900 mb-2">
                                Business Setup Guide
                              </h3>
                              <p className="text-gray-700 text-sm">
                                AI-generated business setup content will appear
                                here after processing your requirements.
                              </p>
                              <div className="mt-4 p-4 bg-blue-100 rounded-lg border border-blue-300">
                                <p className="text-blue-800 text-sm">
                                  💡 This section will contain personalized
                                  business setup guidance based on your specific
                                  requirements and the AI-generated manual.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Equipment Tab */}
                      {activeTab === "equipment" && (
                        <div>
                          {renderStructuredContent("equipment") || (
                            <div className="mb-6 p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-200">
                              <h3 className="text-lg font-bold text-gray-900 mb-2">
                                Equipment & Infrastructure
                              </h3>
                              <p className="text-gray-700 text-sm">
                                AI-generated equipment and infrastructure
                                content will appear here after processing your
                                requirements.
                              </p>
                              <div className="mt-4 p-4 bg-orange-100 rounded-lg border border-orange-300">
                                <p className="text-orange-800 text-sm">
                                  💡 This section will contain personalized
                                  equipment and infrastructure guidance based on
                                  your specific requirements and the
                                  AI-generated manual.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* HR Tab */}
                      {activeTab === "hr" && (
                        <div>
                          {renderStructuredContent("hr") || (
                            <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                              <h3 className="text-lg font-bold text-gray-900 mb-2">
                                HR & Staffing
                              </h3>
                              <p className="text-gray-700 text-sm">
                                AI-generated HR and staffing content will appear
                                here after processing your requirements.
                              </p>
                              <div className="mt-4 p-4 bg-green-100 rounded-lg border border-green-300">
                                <p className="text-green-800 text-sm">
                                  💡 This section will contain personalized HR
                                  and staffing guidance based on your specific
                                  requirements and the AI-generated manual.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Financial Tab */}
                      {activeTab === "financial" && (
                        <div>
                          {renderStructuredContent("financial") || (
                            <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                              <h3 className="text-lg font-bold text-gray-900 mb-2">
                                Financial Planning
                              </h3>
                              <p className="text-gray-700 text-sm">
                                AI-generated financial planning content will
                                appear here after processing your requirements.
                              </p>
                              <div className="mt-4 p-4 bg-purple-100 rounded-lg border border-purple-300">
                                <p className="text-purple-800 text-sm">
                                  💡 This section will contain personalized
                                  financial planning guidance based on your
                                  specific requirements and the AI-generated
                                  manual.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Inventory Tab */}
                      {activeTab === "inventory" && (
                        <div>
                          {renderStructuredContent("inventory") || (
                            <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
                              <h3 className="text-lg font-bold text-gray-900 mb-2">
                                Inventory & Supply Chain
                              </h3>
                              <p className="text-gray-700 text-sm">
                                AI-generated inventory and supply chain content
                                will appear here after processing your
                                requirements.
                              </p>
                              <div className="mt-4 p-4 bg-blue-100 rounded-lg border border-blue-300">
                                <p className="text-blue-800 text-sm">
                                  💡 This section will contain personalized
                                  inventory and supply chain guidance based on
                                  your specific requirements and the
                                  AI-generated System Guide.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Marketing Tab */}
                      {activeTab === "marketing" && (
                        <div>
                          {renderStructuredContent("marketing") || (
                            <div className="mb-6 p-4 bg-gradient-to-r from-pink-50 to-rose-50 rounded-lg border border-pink-200">
                              <h3 className="text-lg font-bold text-gray-900 mb-2">
                                Marketing Strategy
                              </h3>
                              <p className="text-gray-700 text-sm">
                                AI-generated marketing strategy content will
                                appear here after processing your requirements.
                              </p>
                              <div className="mt-4 p-4 bg-pink-100 rounded-lg border border-pink-300">
                                <p className="text-pink-800 text-sm">
                                  💡 This section will contain personalized
                                  marketing strategy guidance based on your
                                  specific requirements and the AI-generated
                                  manual.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Compliance Tab */}
                      {activeTab === "compliance" && (
                        <div>
                          {renderStructuredContent("compliance") || (
                            <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border border-red-200">
                              <h3 className="text-lg font-bold text-gray-900 mb-2">
                                Compliance & Legal
                              </h3>
                              <p className="text-gray-700 text-sm">
                                AI-generated compliance and legal content will
                                appear here after processing your requirements.
                              </p>
                              <div className="mt-4 p-4 bg-red-100 rounded-lg border border-red-300">
                                <p className="text-red-800 text-sm">
                                  💡 This section will contain personalized
                                  compliance and legal guidance based on your
                                  specific requirements and the AI-generated
                                  manual.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Partnership Tab */}
                      {activeTab === "partnership" && (
                        <div>
                          {renderStructuredContent("partnership") || (
                            <div className="mb-6 p-4 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-lg border border-teal-200">
                              <h3 className="text-lg font-bold text-gray-900 mb-2">
                                Partnership & Community
                              </h3>
                              <p className="text-gray-700 text-sm">
                                AI-generated partnership and community content
                                will appear here after processing your
                                requirements.
                              </p>
                              <div className="mt-4 p-4 bg-teal-100 rounded-lg border border-teal-300">
                                <p className="text-teal-800 text-sm">
                                  💡 This section will contain personalized
                                  partnership and community guidance based on
                                  your specific requirements and the
                                  AI-generated manual.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Scalability Tab */}
                      {activeTab === "scalability" && (
                        <div>
                          {renderStructuredContent("scalability") || (
                            <div className="mb-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200">
                              <h3 className="text-lg font-bold text-gray-900 mb-2">
                                Scalability Plan
                              </h3>
                              <p className="text-gray-700 text-sm">
                                AI-generated scalability plan content will
                                appear here after processing your requirements.
                              </p>
                              <div className="mt-4 p-4 bg-indigo-100 rounded-lg border border-indigo-300">
                                <p className="text-indigo-800 text-sm">
                                  💡 This section will contain personalized
                                  scalability plan guidance based on your
                                  specific requirements and the AI-generated
                                  manual.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Enhanced Sidebar */}
                <div className="lg:col-span-1 space-y-4">
                  {/* Export Options */}
                  <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
                    <div
                      className={`bg-gradient-to-r ${
                        showStoreSetup
                          ? "from-orange-600 to-orange-700"
                          : showHireExpert
                          ? "from-orange-600 to-orange-700"
                          : `from-${getTabColor()}-600 to-${getTabColor()}-700`
                      } text-white p-3`}
                    >
                      <h3 className="text-base font-semibold">
                        Export Options
                      </h3>
                    </div>
                    <div className="p-3 space-y-2">
                      <button
                        onClick={handleExportPDF}
                        className={`w-full flex items-center justify-between p-3 bg-gradient-to-r ${
                          showStoreSetup
                            ? "from-orange-50 to-orange-100 border-orange-200 hover:from-orange-100 hover:to-orange-200"
                            : showHireExpert
                            ? "from-orange-50 to-orange-100 border-orange-200 hover:from-orange-100 hover:to-orange-200"
                            : `from-${getTabColor()}-50 to-${getTabColor()}-100 border-${getTabColor()}-200 hover:from-${getTabColor()}-100 hover:to-${getTabColor()}-200`
                        } rounded-lg border transition-all duration-200 group`}
                      >
                        <div className="flex items-center">
                          <div
                            className={`${
                              showStoreSetup
                                ? "bg-orange-500"
                                : showHireExpert
                                ? "bg-orange-500"
                                : `bg-${getTabColor()}-500`
                            } p-1.5 rounded-lg mr-2`}
                          >
                            <Download className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium text-gray-900 text-sm">
                            Download as PDF
                          </span>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 text-gray-400 ${
                            showStoreSetup
                              ? "group-hover:text-orange-600"
                              : showHireExpert
                              ? "group-hover:text-green-600"
                              : `group-hover:text-${getTabColor()}-600`
                          } transition-colors`}
                        />
                      </button>
                      <button
                        onClick={handleExportDOCX}
                        className={`w-full flex items-center justify-between p-3 bg-gradient-to-r ${
                          showStoreSetup
                            ? "from-orange-50 to-orange-100 border-orange-200 hover:from-orange-100 hover:to-orange-200"
                            : showHireExpert
                            ? "from-green-50 to-green-100 border-green-200 hover:from-green-100 hover:to-green-200"
                            : `from-${getTabColor()}-50 to-${getTabColor()}-100 border-${getTabColor()}-200 hover:from-${getTabColor()}-100 hover:to-${getTabColor()}-200`
                        } rounded-lg border transition-all duration-200 group`}
                      >
                        <div className="flex items-center">
                          <div
                            className={`${
                              showStoreSetup
                                ? "bg-orange-500"
                                : showHireExpert
                                ? "bg-green-500"
                                : `bg-${getTabColor()}-500`
                            } p-1.5 rounded-lg mr-2`}
                          >
                            <FileText className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium text-gray-900 text-sm">
                            Export as Docx
                          </span>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 text-gray-400 ${
                            showStoreSetup
                              ? "group-hover:text-orange-600"
                              : showHireExpert
                              ? "group-hover:text-green-600"
                              : `group-hover:text-${getTabColor()}-600`
                          } transition-colors`}
                        />
                      </button>
                      <button
                        onClick={handleExportGoogleDocs}
                        className={`w-full flex items-center justify-between p-3 bg-gradient-to-r ${
                          showStoreSetup
                            ? "from-orange-50 to-orange-100 border-orange-200 hover:from-orange-100 hover:to-orange-200"
                            : showHireExpert
                            ? "from-green-50 to-green-100 border-green-200 hover:from-green-100 hover:to-green-200"
                            : `from-${getTabColor()}-50 to-${getTabColor()}-100 border-${getTabColor()}-200 hover:from-${getTabColor()}-100 hover:to-${getTabColor()}-200`
                        } rounded-lg border transition-all duration-200 group`}
                      >
                        <div className="flex items-center">
                          <div
                            className={`${
                              showStoreSetup
                                ? "bg-orange-500"
                                : showHireExpert
                                ? "bg-green-500"
                                : `bg-${getTabColor()}-500`
                            } p-1.5 rounded-lg mr-2`}
                          >
                            <Check className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium text-gray-900 text-sm">
                            Google Docs
                          </span>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 text-gray-400 ${
                            showStoreSetup
                              ? "group-hover:text-orange-600"
                              : showHireExpert
                              ? "group-hover:text-green-600"
                              : `group-hover:text-${getTabColor()}-600`
                          } transition-colors`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Enhanced Dashboard Button */}
                  <button
                    onClick={handleBackToDashboard}
                    className={`w-full bg-gradient-to-r ${
                      showStoreSetup
                        ? "from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800"
                        : showHireExpert
                        ? "from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800"
                        : `from-${getTabColor()}-600 to-${getTabColor()}-700 hover:from-${getTabColor()}-700 hover:to-${getTabColor()}-800`
                    } text-white py-3 px-4 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1`}
                  >
                    <div className="flex items-center justify-center">
                      <Home className="w-4 h-4 mr-2" />
                      <span className="text-sm">Dashboard</span>
                    </div>
                  </button>

                  {/* Quick Actions */}
                  <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
                    <div
                      className={`bg-gradient-to-r ${
                        showStoreSetup
                          ? "from-orange-600 to-orange-700"
                          : showHireExpert
                          ? "from-orange-600 to-orange-700"
                          : `from-${getTabColor()}-600 to-${getTabColor()}-700`
                      } text-white p-3`}
                    >
                      <h3 className="text-base font-semibold">Quick Actions</h3>
                    </div>
                    <div className="p-3 space-y-2">
                      <button
                        onClick={
                          showStoreSetup
                            ? handleCloseStoreSetup
                            : showHireExpert
                            ? handleCloseHireExpert
                            : undefined
                        }
                        className={`w-full flex items-center justify-between p-3 bg-white rounded-lg border ${
                          showStoreSetup
                            ? "border-orange-200 hover:bg-orange-50"
                            : showHireExpert
                            ? "border-orange-200 hover:bg-orange-50"
                            : `border-${getTabColor()}-200 hover:bg-${getTabColor()}-50`
                        } transition-all duration-200 group`}
                      >
                        <div className="flex items-center">
                          <div
                            className={`${
                              showStoreSetup
                                ? "bg-orange-500"
                                : showHireExpert
                                ? "bg-orange-500"
                                : `bg-${getTabColor()}-500`
                            } p-1.5 rounded-lg mr-2`}
                          >
                            <Home className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium text-gray-900 text-sm">
                            Home
                          </span>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 text-gray-400 ${
                            showStoreSetup
                              ? "group-hover:text-orange-600"
                              : showHireExpert
                              ? "group-hover:text-green-600"
                              : `group-hover:text-${getTabColor()}-600`
                          } transition-colors`}
                        />
                      </button>
                      <button
                        onClick={handleStoreSetupClick}
                        className={`w-full flex items-center justify-between p-3 bg-white rounded-lg border transition-all duration-200 group ${
                          showStoreSetup
                            ? "border-orange-400 bg-orange-50 ring-2 ring-orange-200"
                            : `border-${getTabColor()}-200 hover:bg-${getTabColor()}-50`
                        }`}
                      >
                        <div className="flex items-center">
                          <div
                            className={`${
                              showStoreSetup
                                ? "bg-orange-600"
                                : `bg-${getTabColor()}-500`
                            } p-1.5 rounded-lg mr-2 transition-colors`}
                          >
                            <Store className="w-4 h-4 text-white" />
                          </div>
                          <span
                            className={`font-medium text-sm ${
                              showStoreSetup
                                ? "text-orange-700"
                                : "text-gray-900"
                            } transition-colors`}
                          >
                            Set Up Store
                          </span>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 transition-colors ${
                            showStoreSetup
                              ? "text-orange-600 transform rotate-90"
                              : `text-gray-400 group-hover:text-${getTabColor()}-600`
                          }`}
                        />
                      </button>
                      <button
                        onClick={handleHireExpertClick}
                        className={`w-full flex items-center justify-between p-3 bg-white rounded-lg border transition-all duration-200 group ${
                          showHireExpert
                            ? "border-orange-400 bg-orange-50 ring-2 ring-orange-200"
                            : showStoreSetup
                            ? "border-orange-200 hover:bg-orange-50"
                            : `border-${getTabColor()}-200 hover:bg-${getTabColor()}-50`
                        }`}
                      >
                        <div className="flex items-center">
                          <div
                            className={`${
                              showHireExpert
                                ? "bg-orange-600"
                                : showStoreSetup
                                ? "bg-orange-500"
                                : `bg-${getTabColor()}-500`
                            } p-1.5 rounded-lg mr-2 transition-colors`}
                          >
                            <Users className="w-4 h-4 text-white" />
                          </div>
                          <span
                            className={`font-medium text-sm ${
                              showHireExpert
                                ? "text-orange-700"
                                : "text-gray-900"
                            } transition-colors`}
                          >
                            Hire Our Experts
                          </span>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 transition-colors ${
                            showHireExpert
                              ? "text-orange-600 transform rotate-90"
                              : showStoreSetup
                              ? "text-gray-400 group-hover:text-orange-600"
                              : `text-gray-400 group-hover:text-${getTabColor()}-600`
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Progress Indicator */}
                  <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-3">
                    <h4 className="font-medium text-gray-900 mb-2 text-sm">
                      Setup Progress
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-600">Completion</span>
                        <span className="text-green-600 font-medium">100%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-1.5 rounded-full w-full"></div>
                      </div>
                      <p className="text-xs text-gray-500">
                        All sections completed successfully
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Store Setup Modal */}
        {showStoreSetup && (
          <>
            <style jsx global>{`
              .modal-scrollbar::-webkit-scrollbar {
                width: 0px;
                background: transparent;
              }
              .modal-scrollbar {
                scrollbar-width: none;
                -ms-overflow-style: none;
              }
            `}</style>
            <div
              className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 animate-fadeIn"
              style={{ backdropFilter: "blur(4px)" }}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setShowStoreSetup(false);
                }
              }}
            >
              <div
                className="bg-white rounded-2xl shadow-2xl max-w-lg w-full animate-slideUp"
                style={{
                  maxHeight: "calc(100vh - 4rem)",
                  boxShadow:
                    "0 25px 50px -12px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1)",
                }}
              >
                <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gradient-to-r from-orange-500 to-orange-600 rounded-t-2xl">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-white bg-opacity-20 rounded-xl flex items-center justify-center mr-3 backdrop-blur-sm">
                      <Store className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-xl font-bold text-white">
                      Set Up Store
                    </h2>
                  </div>
                  <button
                    onClick={() => setShowStoreSetup(false)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-white bg-opacity-20 hover:bg-opacity-30 text-white transition-all duration-200 backdrop-blur-sm"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
                <div
                  className="modal-scrollbar overflow-y-auto"
                  style={{
                    maxHeight: "calc(100vh - 10rem)",
                  }}
                >
                  <StoreSetupForm onClose={() => setShowStoreSetup(false)} />
                </div>
              </div>
            </div>
          </>
        )}

        {/* Hire Expert Modal */}
        {showHireExpert && (
          <>
            <style jsx global>{`
              .modal-scrollbar::-webkit-scrollbar {
                width: 0px;
                background: transparent;
              }
              .modal-scrollbar {
                scrollbar-width: none;
                -ms-overflow-style: none;
              }
            `}</style>
            <div
              className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 animate-fadeIn"
              style={{ backdropFilter: "blur(4px)" }}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setShowHireExpert(false);
                }
              }}
            >
              <div
                className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full animate-slideUp"
                style={{
                  maxHeight: "calc(100vh - 4rem)",
                  boxShadow:
                    "0 25px 50px -12px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1)",
                }}
              >
                <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gradient-to-r from-orange-500 to-orange-600 rounded-t-2xl">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-white bg-opacity-20 rounded-xl flex items-center justify-center mr-3 backdrop-blur-sm">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-xl font-bold text-white">
                      Hire Our Expert
                    </h2>
                  </div>
                  <button
                    onClick={() => setShowHireExpert(false)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-white bg-opacity-20 hover:bg-opacity-30 text-white transition-all duration-200 backdrop-blur-sm"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
                <div
                  className="modal-scrollbar overflow-y-auto"
                  style={{
                    maxHeight: "calc(100vh - 10rem)",
                  }}
                >
                  <HireExpertForm onClose={() => setShowHireExpert(false)} />
                </div>
              </div>
            </div>
          </>
        )}

        {/* Google Docs Copy Modal */}
        {showGoogleDocsModal && (
          <>
            <div
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
              onClick={(e) => {
                if (e.target === e.currentTarget) setShowGoogleDocsModal(false);
              }}
            >
              <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6">
                <h3 className="text-lg font-bold mb-2">Google Docs Export</h3>
                <p className="text-sm text-gray-700 mb-4">
                  A new Google Doc tab was opened. Switch to it and paste the
                  content (Ctrl+V / ⌘+V).
                </p>
                <div className="mb-4">
                  {googleDocsCopied ? (
                    <p className="text-sm text-green-700">
                      Content copied to clipboard — ready to paste.
                    </p>
                  ) : (
                    <p className="text-sm text-red-600">
                      Could not copy automatically. Use the button below to
                      retry copying, or copy manually from your source.
                    </p>
                  )}
                </div>
                <div className="flex justify-end space-x-2">
                  <button
                    onClick={() => setShowGoogleDocsModal(false)}
                    className="px-4 py-2 rounded bg-gray-200 text-sm"
                  >
                    Close
                  </button>
                  <button
                    onClick={retryCopyForGoogleDocs}
                    className="px-4 py-2 rounded bg-blue-600 text-white text-sm"
                  >
                    Copy Again
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default BusinessSetupGuide;
