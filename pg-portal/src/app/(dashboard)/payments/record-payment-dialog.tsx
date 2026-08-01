"use client";
import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

const schema = z.object({
  amountPaid: z.number().min(1, "Amount must be greater than 0"),
  paymentMode: z.enum(["CASH", "BANK_TRANSFER", "UPI", "CHEQUE", "ONLINE"]),
  transactionRef: z.string().optional(),
  notes: z.string().optional(),
  paidDate: z.string().min(1, "Date is required"),
});

type FormData = z.infer<typeof schema>;

interface RecordPaymentDialogProps {
  open: boolean;
  payment: {
    id: string; tenantName: string; totalDue: number; amountPaid: number; balance: number;
  } | null;
  mode: "full" | "partial";
  onClose: () => void;
  onSuccess: () => void;
}

export function RecordPaymentDialog({ open, payment, mode, onClose, onSuccess }: RecordPaymentDialogProps) {
  const { register, handleSubmit, setValue, reset, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      paymentMode: "UPI",
      paidDate: new Date().toISOString().split("T")[0],
    },
  });

  React.useEffect(() => {
    if (open && payment) {
      reset({
        amountPaid: mode === "full" ? payment.balance : undefined,
        paymentMode: "UPI",
        paidDate: new Date().toISOString().split("T")[0],
      });
    }
  }, [open, payment, mode, reset]);

  const amountPaid = watch("amountPaid");
  const newTotal = payment ? (payment.amountPaid + (Number(amountPaid) || 0)) : 0;

  const onSubmit = async (data: FormData) => {
    if (!payment) return;
    const res = await fetch(`/api/payments/${payment.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amountPaid: payment.amountPaid + data.amountPaid,
        paymentMode: data.paymentMode,
        transactionRef: data.transactionRef,
        notes: data.notes,
        paidDate: new Date(data.paidDate).toISOString(),
      }),
    });

    if (res.ok) {
      toast({ title: "Payment recorded!", description: `${formatCurrency(data.amountPaid)} recorded for ${payment.tenantName}` });
      onSuccess();
    } else {
      toast({ title: "Error", description: "Could not save payment." });
    }
  };

  if (!payment) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Record Payment</DialogTitle>
          <DialogDescription>
            {payment.tenantName} · Outstanding: {formatCurrency(payment.balance)}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 pt-2">
          <div className="rounded-xl bg-[#F9FAFB] dark:bg-gray-800 p-4 grid grid-cols-3 gap-3 text-center text-xs">
            <div>
              <p className="text-[#9CA3AF]">Total Due</p>
              <p className="font-semibold text-[#111827] dark:text-white mt-0.5">{formatCurrency(payment.totalDue)}</p>
            </div>
            <div>
              <p className="text-[#9CA3AF]">Already Paid</p>
              <p className="font-semibold text-emerald-600 mt-0.5">{formatCurrency(payment.amountPaid)}</p>
            </div>
            <div>
              <p className="text-[#9CA3AF]">Balance</p>
              <p className="font-semibold text-[#EF4444] mt-0.5">{formatCurrency(payment.balance)}</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="amountPaid">Amount Received (₹) *</Label>
            <Input id="amountPaid" type="number" min={1} max={payment.balance} placeholder={payment.balance.toString()} {...register("amountPaid", { valueAsNumber: true })} aria-invalid={!!errors.amountPaid} />
            {errors.amountPaid && <p className="text-xs text-[#EF4444]">{errors.amountPaid.message}</p>}
            {amountPaid && Number(amountPaid) > 0 && (
              <p className="text-xs text-[#6B7280]">
                New total paid: {formatCurrency(newTotal)} · Remaining: {formatCurrency(Math.max(0, payment.totalDue - newTotal))}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Payment Mode *</Label>
              <Select defaultValue="UPI" onValueChange={(v) => setValue("paymentMode", v as FormData["paymentMode"])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UPI">UPI</SelectItem>
                  <SelectItem value="CASH">Cash</SelectItem>
                  <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                  <SelectItem value="CHEQUE">Cheque</SelectItem>
                  <SelectItem value="ONLINE">Online</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="paidDate">Payment Date *</Label>
              <Input id="paidDate" type="date" {...register("paidDate")} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="transactionRef">Transaction Ref / UTR</Label>
            <Input id="transactionRef" placeholder="UPI ref or bank UTR" {...register("transactionRef")} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Input id="notes" placeholder="Optional notes" {...register("notes")} />
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Record Payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
