import { useCurrency, CURRENCY_LABELS, type SupportedCurrency } from "@/contexts/CurrencyContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowRightLeft } from "lucide-react";

interface CurrencySelectorProps {
  className?: string;
  compact?: boolean;
}

const CurrencySelector = ({ className = "", compact = false }: CurrencySelectorProps) => {
  const { selectedCurrency, setSelectedCurrency, supportedCurrencies, isLoading } = useCurrency();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {!compact && <ArrowRightLeft className="w-4 h-4 text-muted-foreground shrink-0" />}
      <Select
        value={selectedCurrency || "original"}
        onValueChange={(v) => setSelectedCurrency(v === "original" ? null : (v as SupportedCurrency))}
        disabled={isLoading}
      >
        <SelectTrigger className={compact ? "h-8 text-xs w-[130px]" : "h-9 text-sm w-[160px]"}>
          <SelectValue placeholder="Currency" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="original">Original</SelectItem>
          {supportedCurrencies.map((c) => (
            <SelectItem key={c} value={c}>
              {c} — {CURRENCY_LABELS[c]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default CurrencySelector;
