import { useState, useCallback, useRef, useEffect } from "react";

export interface ToolbarPosition {
  x: number;
  y: number;
}

export interface ToolbarState {
  position: ToolbarPosition | null;
  context: "form" | "section" | "question" | null;
  targetId: string | null;
}

export const useFloatingToolbar = () => {
  const [toolbarState, setToolbarState] = useState<ToolbarState>({
    position: null,
    context: null,
    targetId: null,
  });

  const hideTimeoutRef = useRef<number | null>(null);

  const showToolbar = useCallback(
    (
      element: HTMLElement,
      context: "form" | "section" | "question",
      targetId: string
    ) => {
      // Clear any existing hide timeout
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
      }

      const rect = element.getBoundingClientRect();
      const scrollY = window.scrollY;
      const scrollX = window.scrollX;

      // Calculate position relative to the element
      let x: number;
      let y: number;

      const toolbarWidth = 60; // Approximate toolbar width
      const toolbarHeight = context === "question" ? 160 : context === "section" ? 200 : 60;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      switch (context) {
        case "form":
          // Show at the bottom center of the form
          x = rect.left + rect.width / 2 + scrollX;
          y = rect.bottom + scrollY + 20;
          break;
        case "section":
        case "question":
          // Try to position on the right side first
          x = rect.right + scrollX + 15;
          y = rect.top + scrollY + rect.height / 2;

          // If toolbar would go off the right edge, position on the left
          if (x + toolbarWidth > viewportWidth + scrollX - 20) {
            x = rect.left + scrollX - toolbarWidth - 15;
          }

          // If still off screen (element is too close to left edge), position inside
          if (x < scrollX + 20) {
            x = rect.right + scrollX - toolbarWidth - 20;
          }

          // Ensure toolbar is vertically centered on the element but stays in viewport
          const minY = scrollY + 20;
          const maxY = scrollY + viewportHeight - toolbarHeight - 20;
          
          // Center on element but clamp to viewport
          y = Math.max(minY, Math.min(y - toolbarHeight / 2, maxY));
          break;
        default:
          x = rect.right + scrollX + 15;
          y = rect.top + scrollY + rect.height / 2;
      }

      // Final safety checks to ensure toolbar is always visible
      x = Math.max(scrollX + 10, Math.min(x, viewportWidth + scrollX - toolbarWidth - 10));
      y = Math.max(scrollY + 10, Math.min(y, viewportHeight + scrollY - toolbarHeight - 10));

      setToolbarState({
        position: { x, y },
        context,
        targetId,
      });
    },
    []
  );

  const hideToolbar = useCallback(() => {
    // Add a delay before hiding to prevent flickering when moving between elements
    hideTimeoutRef.current = window.setTimeout(() => {
      setToolbarState({
        position: null,
        context: null,
        targetId: null,
      });
    }, 300);
  }, []);

  const hideToolbarImmediately = useCallback(() => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
    setToolbarState({
      position: null,
      context: null,
      targetId: null,
    });
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
    };
  }, []);

  return {
    toolbarState,
    showToolbar,
    hideToolbar,
    hideToolbarImmediately,
  };
};