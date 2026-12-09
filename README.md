# How Did They? — Remotion videos

Faceless 2D documentaries about real historical engineering problems.

## Structure

| Path | What |
|---|---|
| `src/theme.ts` | Palette, fonts, video size |
| `src/components/ui.tsx` | Design system: EvidenceBadge, SourceTag, SourceCard, QuestionCard, ChapterTitle, SplitCompare, TimelineBar, ForceGauge, Captions… |
| `src/components/art.tsx` | Flat 2D illustrations (worker character, pyramid, sledge, boat, …) |
| `src/components/MapReveal.tsx` | Schematic animated map |
| `src/lib/timeline.tsx` | `Scene` / `Beat` helpers that time visuals to SRT cues |
| `src/episodes/epNN/` | One folder per episode: captions (from SRT), scenes, assembly |
| `episodes/NN-*/` | Scripts (`voiceover.txt`) and production notes |
| `public/epNN/` | Voiceover audio used by the video |

## Preview

```console
npm i
npm run dev
```

## Render (on GitHub, not locally)

GitHub → **Actions** → **Render video** → **Run workflow** → enter the composition ID. It renders in 8 parallel parts plus an audio job, then joins them
(e.g. `Ep01-PyramidStones`). When it finishes, download the MP4 from the run's **Artifacts**.

## New episode workflow

1. Write `episodes/NN-topic/voiceover.txt` and record it.
2. Put the audio in `public/epNN/voiceover.wav` and the SRT next to the script.
3. Generate `src/episodes/epNN/captions.ts` from the SRT, then build scenes with `Scene`/`Beat` on cue numbers.
