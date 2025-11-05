import React from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import ReviewModal from "../components/ReviewModal.jsx";

/**
 * ReviewModalProvider - Handles showing the review modal based on auth state
 * This should be placed high in the component tree, ideally in App.jsx
 */
const ReviewModalProvider = ({ children }) => {
  const {
    user,
    showReviewModal,
    handleReviewSubmitted,
    handleReviewModalClose,
    userStage,
    stageValidated,
  } = useAuth();

  // Only show modal if:
  // 1. User is authenticated
  // 2. User has completed purchase (userStage === "complete")
  // 3. Stage has been validated
  // 4. Modal should be shown (controlled by AuthContext)
  const shouldShowModal =
    user && userStage === "complete" && stageValidated && showReviewModal;

  return (
    <>
      {children}
      <ReviewModal
        user={user}
        isOpen={shouldShowModal}
        onClose={handleReviewModalClose}
        onSubmitSuccess={handleReviewSubmitted}
      />
    </>
  );
};

export default ReviewModalProvider;
