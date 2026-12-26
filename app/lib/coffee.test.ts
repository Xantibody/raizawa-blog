import { describe, expect, it } from "vite-plus/test";
import { fetchBeans } from "./coffee";

const SITE = "https://coffee.example";

const kenya = {
  columns: ["総合"],
  cups: [
    {
      day: "2026-12-24",
      id: "cup-1",
      items: [
        { before: "92℃", label: "湯温", value: "90℃" },
        { label: "総合", value: 3 },
      ],
    },
  ],
  details: [{ label: "焙煎度", value: "中煎り" }],
  id: "bean-1",
  name: "ケニア",
  roaster: "見本珈琲店",
  usual: [{ label: "器具", value: "V60" }],
};

const answering = (response: Response) => async (): Promise<Response> =>
  await Promise.resolve(response);

describe("fetchBeans", () => {
  it("reads the beans from the coffee site", async () => {
    const asked: string[] = [];
    const beans = await fetchBeans(SITE, async (url) => {
      asked.push(url);
      return await answering(Response.json({ beans: [kenya] }))();
    });

    expect(asked).toStrictEqual([`${SITE}/log.json`]);
    expect(beans).toStrictEqual([kenya]);
  });

  it("stops the build when the site sends it to the login page", async () => {
    const response = new Response(undefined, { headers: { location: "/login" }, status: 302 });

    await expect(fetchBeans(SITE, answering(response))).rejects.toThrow(
      `${SITE}/log.json: HTTP 302`,
    );
  });

  it("stops the build when the log has another shape", async () => {
    const response = Response.json({ beans: [{ ...kenya, cups: undefined }] });

    await expect(fetchBeans(SITE, answering(response))).rejects.toThrow("cups");
  });

  it("names the setting that is missing", async () => {
    const reading = fetchBeans(undefined, answering(new Response()));

    await expect(reading).rejects.toThrow("VITE_COFFEE_LOG_URL");
  });
});
