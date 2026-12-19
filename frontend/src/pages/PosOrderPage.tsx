import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { menuApi } from "../api/menu.api";
import { orderApi } from "../api/order.api";
import type { MenuItemDto } from "../types/api.types";

interface CartLine {
  item: MenuItemDto;
  quantity: number;
}

export default function PosOrderPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState("");
  const [tableNumber, setTableNumber] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["menu-items", "available"],
    queryFn: () => menuApi.getAll({ availableOnly: true }),
  });

  const addToCart = (item: MenuItemDto) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.item.id === item.id);
      if (existing) {
        return prev.map((line) =>
          line.item.id === item.id
            ? { ...line, quantity: line.quantity + 1 }
            : line
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const updateQty = (itemId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line.item.id === itemId
            ? { ...line, quantity: line.quantity + delta }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  };

  const total = useMemo(
    () => cart.reduce((sum, line) => sum + line.item.price * line.quantity, 0),
    [cart]
  );

  const placeOrderMutation = useMutation({
    mutationFn: () =>
      orderApi.create({
        customerName: customerName.trim(),
        tableNumber: tableNumber.trim() || undefined,
        items: cart.map((line) => ({
          menuItemId: line.item.id,
          quantity: line.quantity,
        })),
      }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success(`Order ${created.orderNumber} placed!`);
      setCart([]);
      setCustomerName("");
      setTableNumber("");
      navigate("/orders");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Could not place order.");
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error("Add at least one menu item to the order.");
      return;
    }
    placeOrderMutation.mutate();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">POS — New Order</h1>
          <p className="text-sm text-slate-500">
            Tap items to add them to the order. Totals are verified on the server.
          </p>
        </div>

        {isLoading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading available menu...
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => addToCart(item)}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-amber-400 hover:bg-amber-50/40"
              >
                <div>
                  <span className="text-xs font-medium text-slate-500">
                    {item.category}
                  </span>
                  <div className="font-bold text-slate-900">{item.name}</div>
                  <div className="mt-1 text-sm font-semibold text-amber-700">
                    ₹{item.price.toFixed(2)}
                  </div>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                  <Plus className="h-4 w-4" />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex h-fit flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
          <ShoppingCart className="h-5 w-5 text-amber-600" />
          <h2 className="text-lg font-bold text-slate-900">Current Order</h2>
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Customer Name *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Walk-in Guest"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Table Number (optional)
            </label>
            <input
              type="text"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="T-4"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="my-4 max-h-72 space-y-2 overflow-y-auto border-y border-slate-100 py-3">
          {cart.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">
              No items added yet.
            </p>
          ) : (
            cart.map((line) => (
              <div
                key={line.item.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-slate-800">
                    {line.item.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    ₹{line.item.price.toFixed(2)} each
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateQty(line.item.id, -1)}
                    className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center text-sm font-semibold">
                    {line.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(line.item.id, 1)}
                    className="rounded border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateQty(line.item.id, -line.quantity)}
                    className="ml-1 rounded p-1 text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mb-4 flex items-center justify-between text-base font-bold text-slate-900">
          <span>Total</span>
          <span className="text-amber-700">₹{total.toFixed(2)}</span>
        </div>

        <button
          type="submit"
          disabled={placeOrderMutation.isPending || cart.length === 0}
          className="w-full rounded-lg bg-amber-600 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
        >
          {placeOrderMutation.isPending ? "Placing Order..." : "Place Order"}
        </button>
      </form>
    </div>
  );
}
