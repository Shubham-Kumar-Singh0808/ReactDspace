import * as React from "react";
import { Box, Button, TextField } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";

interface DateRangePickerProps {
  onApply: (startDate: string, endDate: string) => void;
}

export default function DateRangePickerCustom({ onApply }: DateRangePickerProps) {
  const [startDate, setStartDate] = React.useState<Dayjs | null>(null);
  const [endDate, setEndDate] = React.useState<Dayjs | null>(null);

  const handleStartDateChange = (newValue: Dayjs | null) => {
    if (newValue) {
      setStartDate(newValue);
      if (endDate && newValue.isAfter(endDate, "day")) {
        setEndDate(null);
      }
    } else {
      setStartDate(null);
    }
  };

  const handleEndDateChange = (newValue: Dayjs | null) => {
    setEndDate(newValue);
  };

  const handleApply = () => {
    if (startDate && endDate) {
      const formattedStart = startDate.format("YYYY-MM-DD");
      const formattedEnd = endDate.format("YYYY-MM-DD");
      onApply(formattedStart, formattedEnd);
    }
  };

  const isApplyDisabled = !startDate || !endDate;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
        sx={{
          padding: 2,
          backgroundColor: "#e9eff2",
          borderRadius: "4px",
          marginBottom: 2,
        }}
        className="date-range-container"
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            gap: 2,
            marginBottom: 2,
          }}
          className="date-inputs"
        >
          <DatePicker
            label="Start Date"
            value={startDate}
            onChange={handleStartDateChange}
            maxDate={endDate || undefined}
            slotProps={{
              textField: {
                size: "small",
                fullWidth: true,
              } as Partial<React.ComponentProps<typeof TextField>>,
            }}
          />
          <DatePicker
            label="End Date"
            value={endDate}
            onChange={handleEndDateChange}
            minDate={startDate || undefined}
            slotProps={{
              textField: {
                size: "small",
                fullWidth: true,
              } as Partial<React.ComponentProps<typeof TextField>>,
            }}
          />
        </Box>

        <Box sx={{ display: "flex", justifyContent: "center", gap: 2 }}>
          <Button
            variant="outlined"
            onClick={() => {
              setStartDate(null);
              setEndDate(null);
            }}
          >
            Clear
          </Button>
          <Button
            variant="contained"
            onClick={handleApply}
            className="date-apply-btn"
            disabled={isApplyDisabled}
          >
            APPLY
          </Button>
        </Box>
      </Box>
    </LocalizationProvider>
  );
}
