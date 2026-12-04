import { Download, FileCode2, FileJson, Image, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/LanguageContext";
import type { OrgExportSelection } from "@/lib/orgExportZip";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selection: OrgExportSelection;
  onSelectionChange: (selection: OrgExportSelection) => void;
  exporting: boolean;
  onExport: () => void;
  orgName: string;
  themeStyle?: React.CSSProperties;
}

export default function OrgExportDialog({ open, onOpenChange, selection, onSelectionChange, exporting, onExport, orgName, themeStyle }: Props) {
  const { language } = useLanguage();
  const fi = language === "fi";
  const options: { key: keyof OrgExportSelection; label: string; format: string; icon: typeof FileJson }[] = [
    { key: "bpmn", label: fi ? "BPMN-kaaviot" : "BPMN diagrams", format: ".bpmn", icon: FileCode2 },
    { key: "png", label: fi ? "Kaavioiden kuvat" : "Diagram images", format: ".png", icon: Image },
    { key: "processMetadata", label: fi ? "Prosessien tiedot ja vaiheet" : "Process details and steps", format: ".json", icon: FileJson },
    { key: "organization", label: fi ? "Organisaation ryhmät, roolit ja jäsenet" : "Organization groups, roles and members", format: ".json", icon: FileJson },
    { key: "systems", label: fi ? "Järjestelmälista" : "Systems inventory", format: ".json", icon: FileJson },
  ];
  return (
    <Dialog open={open} onOpenChange={(value) => { if (!exporting) onOpenChange(value); }}>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-lg max-h-[90dvh] overflow-y-auto" style={themeStyle} data-org-theme>
        <DialogHeader>
          <DialogTitle>{fi ? "Vie organisaatio" : "Export organization"}</DialogTitle>
          <DialogDescription className="break-words">{orgName} · ZIP</DialogDescription>
        </DialogHeader>
        <div className="divide-y rounded-lg border">
          {options.map(({ key, label, format, icon: Icon }) => (
            <label key={key} className="flex cursor-pointer items-center gap-3 px-4 py-4 hover:bg-muted/50">
              <Checkbox checked={selection[key]} disabled={exporting} onCheckedChange={(checked) => onSelectionChange({ ...selection, [key]: checked === true })} aria-label={label} />
              <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 text-sm font-medium break-words">{label}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{format}</span>
            </label>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" disabled={exporting} onClick={() => onSelectionChange({ bpmn: true, png: true, processMetadata: true, organization: true, systems: true })}>{fi ? "Valitse kaikki" : "Select all"}</Button>
          <Button variant="ghost" size="sm" disabled={exporting} onClick={() => onSelectionChange({ bpmn: false, png: false, processMetadata: false, organization: false, systems: false })}>{fi ? "Tyhjennä" : "Clear"}</Button>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" disabled={exporting} onClick={() => onOpenChange(false)}>{fi ? "Peruuta" : "Cancel"}</Button>
          <Button disabled={exporting || !Object.values(selection).some(Boolean)} onClick={onExport} className="gap-2">
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {exporting ? (fi ? "Viedään…" : "Exporting…") : (fi ? "Lataa ZIP" : "Download ZIP")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}