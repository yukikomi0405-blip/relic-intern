import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

// シニア向け：高さはたっぷり（最小 3rem = 60px）、文字は太く
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl text-base font-bold leading-snug text-center transition-[transform,background-color] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-6 [&_svg]:shrink-0 cursor-pointer select-none',
  {
    variants: {
      variant: {
        default: 'bg-shu text-white shadow-[0_3px_0_var(--color-shu-dark)] hover:bg-shu-dark',
        secondary: 'border-2 border-muted bg-paper text-sumi hover:bg-shu-soft',
        line: 'bg-line-green text-line-text shadow-[0_3px_0_#04a144] hover:brightness-95',
        danger: 'border-2 border-danger bg-paper text-danger hover:bg-red-50',
        ghost: 'text-sumi underline underline-offset-4 hover:bg-shu-soft',
      },
      size: {
        default: 'min-h-12 px-4 py-2',
        lg: 'min-h-14 px-4 py-3 text-lg',
        sm: 'min-h-10 px-4 py-1 text-sm',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
})
Button.displayName = 'Button'

export { Button, buttonVariants }
