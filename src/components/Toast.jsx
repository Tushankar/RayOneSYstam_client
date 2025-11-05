import React from "react";

const Toast = ({ toast }) => {
  if (!toast) return null;

  const { type = "info", message } = toast;

  const bg =
    type === "error"
      ? "bg-red-50 border-red-200 text-red-700"
      : "bg-green-50 border-green-200 text-green-700";

  return (
    <div className={`max-w-sm w-full ${bg} border p-3 rounded-lg shadow-lg`}>
      <div className="text-sm">{message}</div>
    </div>
  );
};

export default Toast;
