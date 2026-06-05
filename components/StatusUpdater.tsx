"use client";

import { useState } from "react";
import { updateOrderStatusAction } from "@/lib/actions";

interface StatusUpdaterProps {
  orderId: string;
  currentStatus: string;
}

export default function StatusUpdater({ orderId, currentStatus }: StatusUpdaterProps) {
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (newStatus: any) => {
    setLoading(true);
    try {
      const result = await updateOrderStatusAction(orderId, newStatus);
      if (result.success) {
        setStatus(newStatus);
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  return (
    <select
      disabled={loading}
      value={status}
      onChange={(e) => handleStatusChange(e.target.value)}
      className="text-xs font-bold uppercase bg-background border border-border rounded-full px-3 py-1 outline-none focus:ring-2 focus:ring-primary/20"
    >
      <option value="Pending">Pending</option>
      <option value="Processing">Processing</option>
      <option value="Shipped">Shipped</option>
      <option value="Delivered">Delivered</option>
      <option value="Cancelled">Cancelled</option>
    </select>
  );
}
