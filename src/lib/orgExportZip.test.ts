import { describe, expect, it, vi } from "vitest";
import type { Project } from "@/lib/api";
import { buildOrgZip, DEFAULT_ORG_EXPORT_SELECTION, type OrgExportSelection } from "./orgExportZip";

const none: OrgExportSelection = { bpmn: false, png: false, processMetadata: false, organization: false, systems: false };
const data = {
  orgId: "org", orgName: "Example", folders: [], positions: [], members: [], groups: [],
  systemTags: [{ tag_name: "Moovy" }],
  projects: [{ id: "p", name: "Payment", organization_id: "org", folder_id: null, bpmn_xml: "<definitions />", process_steps: [], system_tags: [] } as unknown as Project],
};
const paths = (zip: Awaited<ReturnType<typeof buildOrgZip>>) => Object.values(zip.files).filter((file) => !file.dir).map((file) => file.name);

describe("organization export content selection", () => {
  it("exports only BPMN without rendering images", async () => {
    const render = vi.fn();
    const zip = await buildOrgZip({ ...data, selection: { ...none, bpmn: true } }, render);
    expect(paths(zip)).toEqual(["EXPORT_Example/Prosessit/Ei_kansiota/Payment.bpmn"]);
    expect(render).not.toHaveBeenCalled();
  });
  it("exports only images", async () => {
    const render = vi.fn().mockResolvedValue(new Blob(["image"]));
    const zip = await buildOrgZip({ ...data, selection: { ...none, png: true } }, render);
    expect(paths(zip)).toEqual(["EXPORT_Example/Prosessit/Ei_kansiota/Payment.png"]);
    expect(render).toHaveBeenCalledWith("<definitions />");
  });
  it("exports only the systems JSON list", async () => {
    const zip = await buildOrgZip({ ...data, selection: { ...none, systems: true } });
    expect(paths(zip)).toEqual(["EXPORT_Example/IT_Jarjestelmat/jarjestelmalistaus.json"]);
    expect(JSON.parse(await zip.file(paths(zip)[0])?.async("string") ?? "[]")[0].name).toBe("Moovy");
  });
  it("exports process metadata independently", async () => {
    const zip = await buildOrgZip({ ...data, selection: { ...none, processMetadata: true } });
    expect(paths(zip)).toEqual(["EXPORT_Example/Prosessit/Ei_kansiota/Payment_metadata.json"]);
  });
  it("exports organization JSON independently", async () => {
    const zip = await buildOrgZip({ ...data, selection: { ...none, organization: true } });
    expect(paths(zip)).toEqual(["EXPORT_Example/Organisaatio/ryhmat_ja_roolit.json"]);
  });
  it("keeps all five file types selected by default", async () => {
    expect(DEFAULT_ORG_EXPORT_SELECTION).toEqual({ bpmn: true, png: true, processMetadata: true, organization: true, systems: true });
    expect(paths(await buildOrgZip(data, vi.fn().mockResolvedValue(new Blob(["image"]))))).toHaveLength(5);
  });
  it("rejects an empty selection", async () => {
    await expect(buildOrgZip({ ...data, selection: none })).rejects.toThrow("No export content selected");
  });
});