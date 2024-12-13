import * as React from "react"
import { cn } from "@/lib/utils"

interface MaterialButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "filled" | "outlined" | "text"
  color?: "primary" | "secondary" | "error"
  size?: "small" | "medium" | "large"
  fullWidth?: boolean
  startIcon?: React.ReactNode
  endIcon?: React.ReactNode
}

const MaterialButton = React.forwardRef<HTMLButtonElement, MaterialButtonProps>(
  ({ 
    className, 
    variant = "filled", 
    color = "primary",
    size = "medium",
    fullWidth = false,
    startIcon,
    endIcon,
    children,
    disabled,
    ...props 
  }, ref) => {
    const [ripple, setRipple] = React.useState<{ x: number; y: number } | null>(null)

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      const button = event.currentTarget
      const rect = button.getBoundingClientRect()
      const rippleX = event.clientX - rect.left
      const rippleY = event.clientY - rect.top
      
      setRipple({ x: rippleX, y: rippleY })
      setTimeout(() => setRipple(null), 600)

      props.onClick?.(event)
    }

    const variants = {
      filled: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/90",
        error: "bg-red-500 text-white hover:bg-red-600",
      },
      outlined: {
        primary: "border-2 border-primary text-primary hover:bg-primary/10",
        secondary: "border-2 border-secondary text-secondary hover:bg-secondary/10",
        error: "border-2 border-red-500 text-red-500 hover:bg-red-50",
      },
      text: {
        primary: "text-primary hover:bg-primary/10",
        secondary: "text-secondary hover:bg-secondary/10",
        error: "text-red-500 hover:bg-red-50",
      },
    }

    const sizes = {
      small: "h-8 px-3 text-sm",
      medium: "h-10 px-4",
      large: "h-12 px-6 text-lg",
    }

    return (
      <button
        ref={ref}
        onClick={handleClick}
        className={cn(
          "relative overflow-hidden rounded-md font-medium transition-all duration-200",
          "inline-flex items-center justify-center",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-50",
          variants[variant][color],
          sizes[size],
          fullWidth && "w-full",
          className
        )}
        disabled={disabled}
        {...props}
      >
        {startIcon && <span className="mr-2">{startIcon}</span>}
        {children}
        {endIcon && <span className="ml-2">{endIcon}</span>}
        {ripple && (
          <span
            className="absolute rounded-full bg-white/30 animate-ripple"
            style={{
              width: "200px",
              height: "200px",
              left: ripple.x - 100,
              top: ripple.y - 100,
            }}
          />
        )}
      </button>
    )
  }
)
MaterialButton.displayName = "MaterialButton"

export { MaterialButton }