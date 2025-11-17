# Performance of Skydar

## Introduction and Methodology

### How we gathered data
We used the "Performance" tab in DevTools tab and also using lighthouse.
This allowed us to get information about DCL, FCP, LCP, TBT, and Render-Blocking Requests and how it was affected negatively

### Report Environment
Browser: Chrome (Versions 142.0.7444.163)
Device: Windows 11, 64-bit desktop PC
Viewport: 1920 x 1080

We made reports in different scenarios
1. Network: 4G throttle + CPU: 4 X slowdown
2. Network: No throttle + CPU: No throttle

For each scenario we ran three trials and recorded the averaged metrics for DCL, FCP, LCP, TBT(Scripting time) and Render-Blocking Requests.
To ensure our results were accurate.


## Baseline Performance

We used two main tools to evaluate the initial performance. DevTools Performance tab allowed us to provide detailed timings for DCL, FCP, LCP, TBT(Scripting time) and Render-Blocking Requests which allows us to see how much we improved our website. Lighthouse allowed us to target what problems were linked to latency in certain areas, such as large CSS files which causes render-blocking, large JS files which cause a lot of work on the main thread, importing large fonts takes time and causes render-blocking and many other issues. Together we can target specific issues and demonstrate how it impacts our baseline measurements. There was issue about shifting which we can clearly see on the initial load but other then that most of the isues are noticable on slower networks where the time differnce can be impacted a lot.

## Summary of Changes 

<!-- Briefly describe each change and the impact it had on performance (be specific). If there
was no performance improvement, explain why that might be the case -->

### <!-- Change 1 -->

Lead: <!-- name of main contributor to this change -->
Link: <!-- gitlab url to specific lines of code -->

...

### <!-- Change n -->

Lead: <!-- name of main contributor to this change -->
Link: <!-- gitlab url to specific lines of code -->

## Conclusion

<!-- Summarize which changes had the greatest impact, note any surprising results and list 2-3 main 
things you learned from this experience. -->