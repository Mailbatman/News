import * as React from "react"
import { cn } from "@/lib/utils"

interface MaterialCardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: "low" | "medium" | "high"
  children?: React.ReactNode
}

const MaterialCard = React.forwardRef<HTMLDivElement, MaterialCardProps>(
  ({ className, elevation = "low", children, ...props }, ref) => {
    const elevationClasses = {
      low: "hover:shadow-md shadow-sm",
      medium: "hover:shadow-lg shadow-md",
      high: "hover:shadow-xl shadow-lg",
    }

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-lg bg-white dark:bg-gray-800",
          "p-4 transition-all duration-300 ease-in-out",
          "hover:translate-y-[-2px]",
          elevationClasses[elevation],
          "border border-gray-200 dark:border-gray-700",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
MaterialCard.displayName = "MaterialCard"

export { MaterialCard }