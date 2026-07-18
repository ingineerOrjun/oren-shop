"use client";

import { HelpCircle, ShoppingCart } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toaster";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/** Dev-only showcase of the feedback components for visual verification. */
export function FeedbackDemo() {
  return (
    <div className="grid gap-6">
      {/* Badges */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge>Neutral</Badge>
        <Badge variant="brand">New</Badge>
        <Badge variant="success">In stock</Badge>
        <Badge variant="warning">Low stock</Badge>
        <Badge variant="error">Sold out</Badge>
        <Badge variant="info">Info</Badge>
        <Badge variant="outline">Outline</Badge>
      </div>

      {/* Alerts */}
      <Alert variant="success">
        <AlertTitle>Order placed</AlertTitle>
        <AlertDescription>Pay with cash when it arrives.</AlertDescription>
      </Alert>
      <Alert variant="error">
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription>Your card was declined. Try another method.</AlertDescription>
      </Alert>

      {/* Loading */}
      <div className="flex items-center gap-4">
        <Spinner />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>

      {/* Interactive overlays */}
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => toast.success("Added to cart")}>
          <ShoppingCart /> Fire toast
        </Button>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Open dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Remove item?</DialogTitle>
              <DialogDescription>This will remove it from your cart.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="ghost">Cancel</Button>
              <Button variant="destructive">Remove</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="secondary">Open cart drawer</Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetTitle>Your cart</SheetTitle>
            <SheetDescription>2 items ready for checkout.</SheetDescription>
          </SheetContent>
        </Sheet>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Help">
              <HelpCircle />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Cash on delivery available</TooltipContent>
        </Tooltip>
      </div>

      {/* Empty & error states */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border">
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart on any product to save it."
            action={<Button size="sm">Browse products</Button>}
          />
        </div>
        <div className="rounded-lg border">
          <ErrorState action={<Button size="sm" variant="outline">Retry</Button>} />
        </div>
      </div>
    </div>
  );
}
