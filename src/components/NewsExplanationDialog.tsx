import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface NewsExplanationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  explanation: string | null;
  isLoading: boolean;
}

export function NewsExplanationDialog({
  isOpen,
  onClose,
  explanation,
  isLoading,
}: NewsExplanationDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[800px] h-[600px]">
        <DialogHeader>
          <DialogTitle>News Explanation</DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-full pr-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : (
            <div className="whitespace-pre-wrap">{explanation}</div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}