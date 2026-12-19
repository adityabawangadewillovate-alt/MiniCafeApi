import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { orderApi } from "../api/order.api";
import type { OrderStatus } from "../types/api.types";

const statusTabs: ("All" | OrderStatus)[] = [
  "All",
  "Pending",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled",
];

const badgeColors: Record<OrderStatus, string> = {
  Pending: "bg-amber-100 text-amber-800",
  Preparing: "bg-blue-100 text-blue-800",
  Ready: "bg-emerald-100 text-emerald-800",
  Completed: "bg-slate-200 text-slate-700",
  Cancelled: "bg-rose-100 text-rose-700",
};

const nextStatusMap: Partial<Record<OrderStatus, OrderStatus>> = {
  Pending: "Preparing",
  Preparing: "Ready",
  Ready: "Completed",
};

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All");

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders", statusFilter],
    queryFn: () =>
      orderApi.getAll(statusFilter === "All" ? undefined : statusFilter),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
      orderApi.updateStatus(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success(`${updated.orderNumber} → ${updated.status}`);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to update status.");
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Orders Board</h1>
        <p className="text-sm text-slate-500">
          Track live orders and advance kitchen status.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {statusTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              statusFilter === tab
                ? "bg-amber-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No orders in this state.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {orders.map((order) => {
            const nextStatus = nextStatusMap[order.status];
            return (
              <div
                key={order.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {order.orderNumber}
                      </div>
                      <div className="text-xs text-slate-500">
                        {order.customerName}
                        {order.tableNumber ? ` • Table ${order.tableNumber}` : ""}
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        badgeColors[order.status]
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <ul className="mt-4 space-y-1.5 border-y border-slate-100 py-3 text-sm">
                    {order.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between text-slate-700">
                        <span>
                          {item.quantity} × {item.menuItemName}
                        </span>
                        <span className="font-medium">
                          ₹{item.lineTotal.toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-amber-700">
                    Total: ₹{order.totalAmount.toFixed(2)}
                  </span>

                  <div className="flex items-center gap-2">
                    {nextStatus && (
                      <button
                        onClick={() =>
                          statusMutation.mutate({ id: order.id, status: nextStatus })
                        }
                        disabled={statusMutation.isPending}
                        className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                      >
                        Mark {nextStatus}
                      </button>
                    )}
                    {order.status !== "Completed" &&
                      order.status !== "Cancelled" && (
                        <button
                          onClick={() =>
                            statusMutation.mutate({
                              id: order.id,
                              status: "Cancelled",
                            })
                          }
                          disabled={statusMutation.isPending}
                          className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          Cancel
                        </button>
                      )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
