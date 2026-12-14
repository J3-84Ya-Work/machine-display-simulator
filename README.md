# Machine Display Simulator

**Live demo:** [machine-display-simulator.vercel.app](https://machine-display-simulator.vercel.app) · bare mode for camera tests: [`?run=1&bare=1`](https://machine-display-simulator.vercel.app/?run=1&bare=1)

A live replica of a label-press operator panel. It was built to develop and test a **camera-based OCR pipeline** that reads production counters off machine screens, before any real footage was available.

> Showcase build. The panel layout is generic and all numbers are simulated.

## Why it exists

Industrial presses often show their counters only on a screen, with no data port. The production-tracking system reads those numbers with a camera. To build that reader you need a screen that changes in realistic ways on demand: counting, pausing, resetting, new jobs. This page is that screen.

## The model

The press measures web in metres. Labels follow from the label length and the number across the web:

```
labels = metres × (1000 / labelLength_mm) × labelsAcross
```

- **Meters / Labels Prod.**: the current job. Counts while running.
- **Meters Total**: a lifetime odometer that always counts while running.
- **Counter mode**: `PAUSE ON` freezes the job counters while the total keeps going.
- **Reset**: zeroes the job counters. **New job** picks a new target.

## Controls

Buttons: Start/Stop, Pause, Reset, New job. Any value can be set from the URL:

```
?run=1&pause=1&speed=39&metersSet=2330&labelLength=88.9&labelsXLine=2&total=18249750&bare=1
```

`bare=1` hides the controls, for pointing a webcam at the screen or capturing frames as OCR test data.

## The OCR pipeline it feeds (private)

The reader it was built for uses four layers of reliability: a Laplacian-variance sharpness gate, burst capture with majority-vote consensus, a confidence gate, and physical validation (counts may only go up, at a rate the press can actually run). A fine-tuned YOLOv8n digit reader was 27× faster than EasyOCR but lost on accuracy, and that trade-off was measured and documented.

## Run locally

```bash
npm install
npm run dev   # http://localhost:4300
```

Next.js 15, React 19, no dependencies beyond that.

---

Built by [Jatin Chourasiya](https://jatinchourasiya.com).
