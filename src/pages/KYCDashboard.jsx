import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  User, Phone, Building, Target, DollarSign, Upload, Camera, Home, Link,
  ChevronDown, CheckCircle, Download, ShieldCheck, Lock, Loader2, FileText,
  XCircle, Clock, AlertCircle
} from "lucide-react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { useAuth } from "../../src/contexts/AuthContext";
import { kycService } from "../../src/services/kycService";
import { useToast } from "../../src/contexts/ToastContext";

const KYCDashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { showToast } = useToast();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // State for the form fields
    const [formData, setFormData] = useState({
        fullName: "",
        phoneNumber: "",
        businessName: "",
        industry: "technology",
    });
    
    // State for file uploads and automated verification
    const [kycStatus, setKycStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [documents, setDocuments] = useState({
        governmentId: null,
        selfie: null,
        proofOfAddress: null,
    });
    const [previews, setPreviews] = useState({
        governmentId: null,
        selfie: null,
        proofOfAddress: null,
    });

    // Fetch user's status and pre-fill form data
    useEffect(() => {
        if (user) {
            fetchKYCStatus();
        } else {
            setLoading(false);
        }
    }, [user]);

    const fetchKYCStatus = async () => {
        try {
            setLoading(true);
            const response = await kycService.getKYCStatus(user.uid);
            if (response.success) {
                setKycStatus(response.data);
                // Pre-fill form with existing data if available
                setFormData(prev => ({
                    ...prev,
                    fullName: response.data.fullName || user.displayName || "",
                    phoneNumber: response.data.phoneNumber || user.phoneNumber || "",
                    businessName: response.data.businessName || "",
                    industry: response.data.industry || "technology",
                }));
            } else {
                setKycStatus({ status: "not_started" });
                setFormData(prev => ({ ...prev, fullName: user.displayName || "" }));
            }
        } catch (error) {
            console.error("Error fetching KYC status:", error);
            showToast("Failed to fetch KYC status", "error");
            setKycStatus({ status: "not_started" });
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleFileUpload = (type, event) => {
        const file = event.target.files[0];
        if (!file) return;
        const validTypes = {
            governmentId: ["image/jpeg", "image/png", "image/jpg"],
            selfie: ["image/jpeg", "image/png", "image/jpg"],
            proofOfAddress: ["image/jpeg", "image/png", "image/jpg", "application/pdf"],
        };
        if (!validTypes[type].includes(file.type)) {
            showToast(`Invalid file type.`, "error"); return;
        }
        if (file.size > 10 * 1024 * 1024) {
            showToast("File size must be less than 10MB.", "error"); return;
        }
        setDocuments((prev) => ({ ...prev, [type]: file }));
        if (file.type.startsWith("image/")) {
            const reader = new FileReader();
            reader.onloadend = () => setPreviews((prev) => ({ ...prev, [type]: reader.result }));
            reader.readAsDataURL(file);
        } else {
            setPreviews((prev) => ({ ...prev, [type]: "pdf" }));
        }
    };

    const handleSubmit = async () => {
        if (!documents.governmentId || !documents.selfie || !documents.proofOfAddress) {
            showToast("Please upload all three required documents.", "error"); return;
        }
        if (!formData.fullName || !formData.phoneNumber || !formData.businessName) {
            showToast("Please fill in your Personal and Business information.", "error"); return;
        }

        setSubmitting(true);
        try {
            const formDataToSend = new FormData();
            formDataToSend.append("userId", user.uid);
            formDataToSend.append("profileData", JSON.stringify(formData)); // Send form data
            
            // Append files
            formDataToSend.append("governmentId", documents.governmentId);
            formDataToSend.append("selfie", documents.selfie);
            formDataToSend.append("proofOfAddress", documents.proofOfAddress);

            const result = await kycService.verifyKYC(formDataToSend);

            if (result.success) {
                showToast(result.message || "Verification processed!", "success");
                await fetchKYCStatus();
            } else {
                showToast(result.error?.detail || result.error || "KYC verification failed", "error");
            }
        } catch (error) {
            console.error("Error submitting KYC:", error);
            showToast(error.response?.data?.error || "Failed to submit.", "error");
        } finally {
            setSubmitting(false);
        }
    };

    const handlePayAndStart = () => {
        localStorage.setItem("userStage", "complete");
        navigate("/dashboard/business-manual");
    };

    // --- UI Helpers & Components ---
    const getStatusIcon = (status) => {
      const s = status?.toLowerCase();
      switch (s) {
        case "approved": return <CheckCircle className="h-5 w-5 text-green-500" />;
        case "declined": case "rejected": return <XCircle className="h-5 w-5 text-red-500" />;
        default: return <Clock className="h-5 w-5 text-yellow-500" />;
      }
    };
    const getStatusColor = (status) => {
      const s = status?.toLowerCase();
      switch (s) {
        case "approved": return "bg-green-100 text-green-800 border-green-200";
        case "declined": case "rejected": return "bg-red-100 text-red-800 border-red-200";
        default: return "bg-yellow-100 text-yellow-800 border-yellow-200";
      }
    };
    const renderWarnings = (warnings) => {
        if (!warnings || warnings.length === 0) return null;
        return (<div className="mt-2 pl-4 border-l-2 border-red-200">{warnings.map((warn, index) => (<p key={index} className="text-xs text-red-600">- {warn.short_description}</p>))}</div>);
    };

    const KYCVerifiedScreen = () => (
        <div className="mx-auto w-full max-w-md md:max-w-2xl">
            <div className="flex justify-center">
                <div className="w-full max-w-md bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div className="bg-gradient-to-r from-orange-400 to-orange-600 p-6 text-center">
                        <div className="inline-flex items-center justify-center bg-white/20 rounded-full w-16 h-16 mx-auto"><CheckCircle className="w-8 h-8 text-white" /></div>
                        <h2 className="text-xl md:text-2xl font-bold text-white mt-4">Verification Approved!</h2>
                        <p className="text-sm text-orange-100 mt-1">You can now access the AI Business Manual.</p>
                    </div>
                    <div className="p-6">
                        <div className="mb-4 text-sm text-gray-700">To access the AI Business Manual Generator, a one-time fee of <strong>$89.99 USD</strong> is required.</div>
                        <div className="mt-6">
                            <button onClick={handlePayAndStart} className="w-full bg-gradient-to-r from-orange-400 to-orange-600 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center hover:from-orange-500 hover:to-orange-700 transition-all"><Lock className="w-4 h-4 mr-2" /> Pay & Start</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
    
    if (loading) {
        return <div className="flex items-center justify-center min-h-[40vh]"><Loader2 className="h-8 w-8 animate-spin text-orange-500" /></div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} activeItem={kycStatus?.status === "approved" ? "Subscribe" : "KYC Verification"} userStage={kycStatus?.status === "approved" ? "subscribe" : "kyc"} />
            <div className="flex-1 lg:ml-64">
                <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} title="KYC Verification" />
                <div className="pt-20 p-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="bg-gradient-to-r from-orange-400 to-orange-600 px-8 py-6">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h2 className="text-2xl font-bold text-white">Complete Your KYC</h2>
                                    <p className="text-orange-100 mt-2">Please fill in your details and provide documents to complete verification.</p>
                                </div>
                                {kycStatus?.status && kycStatus.status !== 'not_started' && (
                                    <div className={`px-4 py-2 rounded-lg border flex items-center gap-2 ${getStatusColor(kycStatus.status)}`}>
                                        {getStatusIcon(kycStatus.status)}
                                        <span className="font-medium capitalize">{kycStatus.status.replace("_", " ")}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="p-6 md:p-8">
                            {kycStatus?.status === 'approved' ? <KYCVerifiedScreen /> : (
                                <>
                                    {kycStatus?.status === 'rejected' && kycStatus.providerData && (
                                        <div className="mb-8">
                                            <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6"><h3 className="font-bold text-red-800">Verification Failed</h3><p className="text-sm text-red-700">Please review the details below and upload corrected documents.</p></div>
                                            <div className="grid md:grid-cols-3 gap-4">
                                                <div className="bg-white rounded-lg border p-4"><div className="flex items-center justify-between mb-2"><span className="text-sm font-medium">ID Verification</span>{getStatusIcon(kycStatus.providerData.idResult?.id_verification?.status)}</div>{renderWarnings(kycStatus.providerData.idResult?.id_verification?.warnings)}</div>
                                                <div className="bg-white rounded-lg border p-4"><div className="flex items-center justify-between mb-2"><span className="text-sm font-medium">Face Match</span>{getStatusIcon(kycStatus.providerData.faceResult?.face_match?.status)}</div>{renderWarnings(kycStatus.providerData.faceResult?.face_match?.warnings)}</div>
                                                <div className="bg-white rounded-lg border p-4"><div className="flex items-center justify-between mb-2"><span className="text-sm font-medium">Address Proof</span>{getStatusIcon(kycStatus.providerData.poaResult?.poa?.status)}</div>{renderWarnings(kycStatus.providerData.poaResult?.poa?.warnings)}</div>
                                            </div>
                                        </div>
                                    )}
                                    {/* Form Fields */}
                                    <div className="mb-8"><h3 className="text-xl font-semibold text-orange-600 mb-6 flex items-center"><User className="w-5 h-5 mr-2" /> Personal Information</h3><div className="grid grid-cols-1 md:grid-cols-2 gap-6"><div><label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label><div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" /><input type="text" value={formData.fullName} onChange={(e) => handleInputChange("fullName", e.target.value)} className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="Enter your full name" /></div></div><div><label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label><div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" /><input type="tel" value={formData.phoneNumber} onChange={(e) => handleInputChange("phoneNumber", e.target.value)} className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="Enter your phone number" /></div></div></div></div>
                                    <div className="mb-8"><h3 className="text-xl font-semibold text-orange-600 mb-6 flex items-center"><Building className="w-5 h-5 mr-2" /> Business Information</h3><div className="grid grid-cols-1 lg:grid-cols-2 gap-6"><div><label className="block text-sm font-medium text-gray-700 mb-2">Business Name</label><div className="relative"><Building className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" /><input type="text" value={formData.businessName} onChange={(e) => handleInputChange("businessName", e.target.value)} className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="Enter your business name" /></div></div><div><label className="block text-sm font-medium text-gray-700 mb-2">Industry</label><div className="relative"><Target className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" /><select value={formData.industry} onChange={(e) => handleInputChange("industry", e.target.value)} className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 appearance-none"><option value="technology">Technology</option><option value="finance">Finance</option><option value="healthcare">Healthcare</option></select><ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" /></div></div></div></div>
                                    {/* Document Upload */}
                                    <div className="mb-8"><h3 className="text-xl font-semibold text-orange-600 mb-6 flex items-center"><Upload className="w-5 h-5 mr-2" /> Document Upload</h3><div className="grid grid-cols-1 lg:grid-cols-3 gap-6"><div><label htmlFor="governmentId-input" className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-400 cursor-pointer block">{previews.governmentId ? <img src={previews.governmentId} className="w-full h-24 object-contain" /> : <><Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />Government ID</>}</label><input id="governmentId-input" type="file" onChange={(e) => handleFileUpload('governmentId', e)} className="hidden" /></div><div><label htmlFor="selfie-input" className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-400 cursor-pointer block">{previews.selfie ? <img src={previews.selfie} className="w-full h-24 object-contain" /> : <><Camera className="w-10 h-10 text-gray-400 mx-auto mb-3" />Selfie</>}</label><input id="selfie-input" type="file" onChange={(e) => handleFileUpload('selfie', e)} className="hidden" /></div><div><label htmlFor="proofOfAddress-input" className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-400 cursor-pointer block">{previews.proofOfAddress ? (previews.proofOfAddress === 'pdf' ? <FileText className="w-10 h-10 text-gray-400 mx-auto mb-3" /> : <img src={previews.proofOfAddress} className="w-full h-24 object-contain" />) : <><FileText className="w-10 h-10 text-gray-400 mx-auto mb-3" />Address Proof</>}</label><input id="proofOfAddress-input" type="file" onChange={(e) => handleFileUpload('proofOfAddress', e)} className="hidden" /></div></div></div>
                                    {/* Submit Button */}
                                    <div className="flex justify-center"><button onClick={handleSubmit} disabled={submitting} className="bg-gradient-to-r from-orange-400 to-orange-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-orange-500 hover:to-orange-700 transition-all disabled:opacity-50 flex items-center">{submitting ? <><Loader2 className="animate-spin h-5 w-5 mr-2" /> Processing...</> : <><ShieldCheck className="w-5 h-5 mr-2" /> Verify & Submit</>}</button></div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default KYCDashboard;