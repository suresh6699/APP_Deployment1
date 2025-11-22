import * as React from "react"
import { DayPicker } from "react-day-picker"
import { cn } from "../../lib/utils"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select"

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  highlightedDates = [],
  ...props
}) {
  const [month, setMonth] = React.useState(props.selected || new Date())

  // Generate years array (from 10 years ago to 5 years in the future)
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 16 }, (_, i) => currentYear - 10 + i)
  
  // Month names
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]

  const handleMonthChange = (newMonth) => {
    setMonth(new Date(month.getFullYear(), parseInt(newMonth), 1))
  }

  const handleYearChange = (newYear) => {
    setMonth(new Date(parseInt(newYear), month.getMonth(), 1))
  }

  const handlePreviousMonth = () => {
    setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))
  }

  React.useEffect(() => {
    if (props.selected) {
      setMonth(props.selected)
    }
  }, [props.selected])

  return (
    <div className="p-3">
      {/* Custom Header with Month and Year Dropdowns */}
      <div className="flex items-center justify-between mb-4 gap-2">
        <button
          onClick={handlePreviousMonth}
          className="h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-slate-100"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        
        <div className="flex items-center gap-2 flex-1 justify-center">
          <Select value={month.getMonth().toString()} onValueChange={handleMonthChange}>
            <SelectTrigger className="w-[130px] h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {months.map((monthName, index) => (
                <SelectItem key={index} value={index.toString()}>
                  {monthName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={month.getFullYear().toString()} onValueChange={handleYearChange}>
            <SelectTrigger className="w-[100px] h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <button
          onClick={handleNextMonth}
          className="h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-slate-100"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <DayPicker
        month={month}
        onMonthChange={setMonth}
        showOutsideDays={showOutsideDays}
        className={cn("", className)}
        classNames={{
          months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
          month: "space-y-4",
          caption: "hidden", // Hide default caption since we're using custom header
          caption_label: "text-sm font-medium",
          nav: "hidden", // Hide default navigation since we're using custom buttons
          nav_button: "hidden",
          nav_button_previous: "hidden",
          nav_button_next: "hidden",
          table: "w-full border-collapse space-y-1",
          head_row: "flex",
          head_cell: "text-slate-500 dark:text-slate-400 rounded-md w-9 font-normal text-[0.8rem]",
          row: "flex w-full mt-2",
          cell: cn(
            "relative p-0 text-center text-sm focus-within:relative focus-within:z-20",
            props.mode === "range"
              ? "[&:has(>.day-range-end)]:rounded-r-md [&:has(>.day-range-start)]:rounded-l-md first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md"
              : "[&:has([aria-selected])]:rounded-md"
          ),
          day: cn(
            "h-9 w-9 p-0 font-normal aria-selected:opacity-100 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-slate-100 rounded-md inline-flex items-center justify-center"
          ),
          day_range_start: "day-range-start",
          day_range_end: "day-range-end",
          day_selected:
            "!bg-blue-600 !text-white hover:!bg-blue-700 hover:!text-white focus:!bg-blue-600 focus:!text-white !font-semibold dark:!bg-blue-500 dark:hover:!bg-blue-600",
          day_today: "bg-slate-200 text-slate-900 font-semibold dark:bg-slate-700 dark:text-slate-100",
          day_outside: "text-slate-400 dark:text-slate-600 opacity-50",
          day_disabled: "text-slate-400 dark:text-slate-600 opacity-50",
          day_range_middle:
            "aria-selected:bg-blue-100 aria-selected:text-slate-900 dark:aria-selected:bg-blue-900 dark:aria-selected:text-slate-100",
          day_hidden: "invisible",
          ...classNames,
        }}
        modifiers={{
          highlighted: highlightedDates,
        }}
        modifiersClassNames={{
          highlighted: "relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:bg-emerald-500 after:rounded-full font-bold text-emerald-600",
        }}
        {...props}
      />
    </div>
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
