import { describe, expect, it } from "vitest";
import { rankCandidates, selectForPage, type RotationCandidate } from "./rotation";

const candidate = (creativeId: string, delivered: number): RotationCandidate => ({
  creativeId,
  advertiserId: `adv-${creativeId}`,
  delivered,
});

describe("fair rotation", () => {
  it("prioritises the advertiser with the largest delivery deficit", () => {
    const ranked = rankCandidates(
      [candidate("a", 100), candidate("b", 10), candidate("c", 55)],
      { random: () => 0.5 },
    );
    expect(ranked[0].creativeId).toBe("b");
    expect(ranked[1].creativeId).toBe("c");
    expect(ranked[2].creativeId).toBe("a");
  });

  it("is not biased by candidate order", () => {
    const forward = rankCandidates([candidate("a", 5), candidate("b", 20)], {
      random: () => 0.9,
    });
    const reversed = rankCandidates([candidate("b", 20), candidate("a", 5)], {
      random: () => 0.9,
    });
    expect(forward[0].creativeId).toBe(reversed[0].creativeId);
    expect(forward[0].creativeId).toBe("a");
  });

  it("uses random tie-breaking among equally served advertisers", () => {
    // Jitter is assigned in candidate order (a then b) and applied descending,
    // so a higher second value favours b and a higher first value favours a.
    const first = [0.1, 0.9];
    const second = [0.9, 0.1];
    const run = (values: number[]) => {
      let index = 0;
      return rankCandidates([candidate("a", 7), candidate("b", 7)], {
        random: () => values[index++ % values.length],
      })[0].creativeId;
    };
    expect(run(first)).toBe("b");
    expect(run(second)).toBe("a");
  });

  it("never repeats an advertiser within one page", () => {
    const picks = selectForPage(
      Array.from({ length: 12 }, (_, i) => candidate(String(i), 0)),
      10,
      { random: () => 0.5 },
    );
    const advertisers = picks.filter(Boolean).map((pick) => pick!.advertiserId);
    expect(advertisers).toHaveLength(10);
    expect(new Set(advertisers).size).toBe(10);
  });

  it("returns null for slots with no eligible inventory", () => {
    const picks = selectForPage([candidate("only", 0)], 5, { random: () => 0.5 });
    expect(picks).toHaveLength(5);
    expect(picks[0]?.creativeId).toBe("only");
    expect(picks.slice(1)).toEqual([null, null, null, null]);
  });

  it("excludes advertisers already used elsewhere on the page", () => {
    const ranked = rankCandidates([candidate("a", 0), candidate("b", 40)], {
      usedAdvertiserIds: ["adv-a"],
      random: () => 0.5,
    });
    expect(ranked.map((pick) => pick.creativeId)).toEqual(["b"]);
  });

  it("keeps a long-run rotation balanced", () => {
    // Simulate 300 page views of 10 slots with 20 advertisers and a realistic
    // feedback loop: each pick increments that advertiser's delivered count.
    const delivered = new Map<string, number>(
      Array.from({ length: 20 }, (_, i) => [`c${i}`, 0]),
    );
    let seed = 42;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    for (let page = 0; page < 300; page += 1) {
      const candidates = [...delivered.entries()].map(([creativeId, count]) => ({
        creativeId,
        advertiserId: `adv-${creativeId}`,
        delivered: count,
      }));
      const picks = selectForPage(candidates, 10, { random });
      for (const pick of picks) {
        if (!pick) continue;
        delivered.set(pick.creativeId, (delivered.get(pick.creativeId) ?? 0) + 1);
      }
    }

    const counts = [...delivered.values()];
    const target = 150; // 3000 impressions / 20 advertisers
    for (const count of counts) {
      expect(Math.abs(count - target)).toBeLessThanOrEqual(3);
    }
    expect(counts.reduce((sum, count) => sum + count, 0)).toBe(3000);
  });
});
