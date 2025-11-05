import React, { useState, useEffect } from 'react';
import { FileText, Download, Eye, CheckCircle, Upload, User, Building, Phone, MapPin } from 'lucide-react';
import Header from './Header';
import Sidebar from './Sidebar';

const Documents = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Get user stage from localStorage with dynamic updates
  const [userStage, setUserStage] = useState(() => {
    return localStorage.getItem('userStage') || 'kyc';
  });
  
  // Listen for localStorage changes
  useEffect(() => {
    const handleStorageChange = () => {
      setUserStage(localStorage.getItem('userStage') || 'kyc');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);
  
  
  // Mock KYC data - in real app this would come from API/context
  const kycData = {
    personalInfo: {
      fullName: "Tushankar Saha",
      phoneNumber: "+91 98765 43210",
      businessName: "Sunrise Analytics",
      industry: "Technology",
      targetAudience: "Small and medium e-commerce businesses in APAC",
      businessModel: "SaaS subscription with professional services add-ons",
      netWorth: "Personal net worth approx. $120,000",
      businessLinks: "https://sunrise-analytics.example.com"
    },
    documents: [
      {
        id: 1,
        type: "Government ID",
        fileName: "government_id.pdf",
        uploadDate: "2024-01-15",
        status: "verified",
        size: "2.4 MB"
      },
      {
        id: 2,
        type: "Selfie with ID",
        fileName: "selfie_with_id.jpg",
        uploadDate: "2024-01-15",
        status: "verified",
        size: "1.8 MB"
      },
      {
        id: 3,
        type: "Address Proof",
        fileName: "address_proof.pdf",
        uploadDate: "2024-01-15",
        status: "verified",
        size: "3.1 MB"
      }
    ],
    verificationStatus: "verified",
    submissionDate: "2024-01-15",
    verificationDate: "2024-01-16"
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar 
        sidebarOpen={sidebarOpen} 
        setSidebarOpen={setSidebarOpen} 
        activeItem="Documents"
        userStage={userStage}
      />

      <div className="flex-1 lg:ml-64">
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="Documents"
        />

        <div className="pt-20 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* KYC Status Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-green-400 to-green-600 px-6 py-4">
                <div className="flex items-center">
                  <CheckCircle className="w-6 h-6 text-white mr-3" />
                  <div>
                    <h2 className="text-xl font-bold text-white">KYC Verification Complete</h2>
                    <p className="text-green-100">Verified on {kycData.verificationDate}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <User className="w-5 h-5 mr-2 text-orange-600" />
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                  <p className="text-gray-800">{kycData.personalInfo.fullName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
                  <p className="text-gray-800">{kycData.personalInfo.phoneNumber}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Business Name</label>
                  <p className="text-gray-800">{kycData.personalInfo.businessName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Industry</label>
                  <p className="text-gray-800 capitalize">{kycData.personalInfo.industry}</p>
                </div>
              </div>
            </div>

            {/* Business Information */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <Building className="w-5 h-5 mr-2 text-orange-600" />
                Business Information
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Target Audience</label>
                  <p className="text-gray-800">{kycData.personalInfo.targetAudience}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Business Model</label>
                  <p className="text-gray-800">{kycData.personalInfo.businessModel}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Net Worth Statement</label>
                  <p className="text-gray-800">{kycData.personalInfo.netWorth}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Business Links</label>
                  <a href={kycData.personalInfo.businessLinks} className="text-orange-600 hover:text-orange-700" target="_blank" rel="noopener noreferrer">
                    {kycData.personalInfo.businessLinks}
                  </a>
                </div>
              </div>
            </div>

            {/* Uploaded Documents */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-orange-600" />
                Uploaded Documents
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {kycData.documents.map((doc) => (
                  <div key={doc.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-800">{doc.type}</h4>
                      <div className="flex items-center text-green-600">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        <span className="text-xs font-medium">Verified</span>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-gray-600">
                      <p><span className="font-medium">File:</span> {doc.fileName}</p>
                      <p><span className="font-medium">Size:</span> {doc.size}</p>
                      <p><span className="font-medium">Uploaded:</span> {doc.uploadDate}</p>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button className="flex-1 bg-orange-50 text-orange-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-orange-100 transition-colors flex items-center justify-center">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </button>
                      <button className="flex-1 bg-gray-50 text-gray-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors flex items-center justify-center">
                        <Download className="w-4 h-4 mr-1" />
                        Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Documents;