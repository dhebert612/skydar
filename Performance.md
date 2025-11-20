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

### Change 1

The map tiles were changed to a Tile service from Carto, which serves tiles through multiple subdomains (a, b, c, d). Given that browsers are limited to a single host for opening multiple parallel connections, tiles now load faster when panning and zooming. Carto tiles also are cached by both the browser and CDN, so tiles previously loaded will be used without a new network request. Overall, this helps reduce the tile download time and makes the map better in terms of performance and smoothness.
Lead: Andy Ionita
Link: [Line of code](https://gitlab.com/dawson-cst-cohort-2026/520/section1/teams/Team-F13/520-project-ionita-hebert-nadarajah/-/blob/staging/client/src/MapLeaflet.jsx?ref_type=heads#L53)

...

### Change 2

The Viewer component has been changed from a regular import to a lazy-loaded component using React.lazy and Suspense, which means that the heavy 3D viewer code (react-three-fiber, drei, Three.js, and texture loaders) will not be part of the initial JavaScript bundle. Rather, this code will only be downloaded when the component itself is rendered. This process decreases the app's initial bundle size on first load, making it a quicker initial loading experience. Overall, this lazy-loaded component keeps the large 3D libraries for rendering and interacting with 3D model files from loading until they are needed and improves load performance.

Lead: Andy Ionita
Link: [Line of code](https://gitlab.com/dawson-cst-cohort-2026/520/section1/teams/Team-F13/520-project-ionita-hebert-nadarajah/-/blob/staging/client/src/App.jsx?ref_type=heads#L9)

...

### Change 3

The method of loading the font was improved by removing the external Google Fonts import and replacing it with font files hosted locally. Before, the browser had to network a request to get the Orbitron font from the Google’s servers which added latency and delayed the initial render of the page. Now, it stores the .ttf files in the project locally, and loads them with @font-face declarations. This gest rid of the external fetch and dependence on a third party, while also enhancing load performance by serving the font from the application server!

Lead: Sriraam Nadarajah
Link: [Line of code](https://gitlab.com/dawson-cst-cohort-2026/520/section1/teams/Team-F13/520-project-ionita-hebert-nadarajah/-/blame/staging/client/src/App.css?ref_type=heads#L1)

...

### Change 4

More CSS rules for mobile was added to improve the layout behaviour on small screens. The modifications change dimensional properties like map wrapper height, planet canvas size, and viewer canvas dimension to now scale using viewport units rather than pixel values. Now, larger components don't take up the entire screen, forced horizontal scrolling is reduced, and elements properly shrink on phone devices. With widths, heights, and overflow on specific containers, the overall interface has improved mobile user experience.

Lead: Sriraam Nadarajah
Link: [Line of code](https://gitlab.com/dawson-cst-cohort-2026/520/section1/teams/Team-F13/520-project-ionita-hebert-nadarajah/-/blob/staging/client/src/App.css?ref_type=heads#L710)

...

### Change 5

I decided to preload the fonts so that when the CSS is ready to apply them, they are already downloaded, reducing the impact of font loading on LCP and preventing layout shifts due to unstyled text.

Lead: David Hebert
Link: [Line of code](https://gitlab.com/dawson-cst-cohort-2026/520/section1/teams/Team-F13/520-project-ionita-hebert-nadarajah/-/blob/staging/client/index.html?ref_type=heads#L8)

...

### Change 6

I lazy-loaded MapLeaflet and PlanetCanvas so their code is not included in the initial bundle. This reduces the amount of JavaScript that must be downloaded and executed on first paint, which helps address Lighthouse’s ‘Reduce unused JavaScript’ warning. 

Lead: David Hebert
Link: [Line of code](https://gitlab.com/dawson-cst-cohort-2026/520/section1/teams/Team-F13/520-project-ionita-hebert-nadarajah/-/blob/staging/client/src/App.jsx?ref_type=heads#L7)

...

### Change 7

I lazy-loaded MapLeaflet and PlanetCanvas so their code is not included in the initial bundle. This reduces the amount of JavaScript that must be downloaded and executed on first paint, which helps address Lighthouse’s ‘Reduce unused JavaScript’ warning. 

Lead: David Hebert
Link: [Line of code](https://gitlab.com/dawson-cst-cohort-2026/520/section1/teams/Team-F13/520-project-ionita-hebert-nadarajah/-/blob/staging/client/src/App.jsx?ref_type=heads#L7)

...

### Change 8

I used an IntersectionObserver on the 3D viewer so it only loads when the viewer section actually enters the viewport. The heavy Canvas and planet rendering don’t run during the first paint, which reduces the amount of JavaScript work on initial load and keeps our LCP from being delayed by the 3D viewer.

Lead: David Hebert
Link: [Line of code](https://gitlab.com/dawson-cst-cohort-2026/520/section1/teams/Team-F13/520-project-ionita-hebert-nadarajah/-/blob/staging/client/src/Viewer.jsx?ref_type=heads#L52)

...

### Change 9

I added width to the app to avoid layout shifting, because when we lazy loaded the 3D viewer, the page height and width briefly changed as the viewer loaded, which caused a visible layout shift. I fixed this by giving the app a fixed width so the layout stays stable while the viewer loads.

Lead: David Hebert
Link: [Line of code](https://gitlab.com/dawson-cst-cohort-2026/520/section1/teams/Team-F13/520-project-ionita-hebert-nadarajah/-/blob/main/client/src/App.css?ref_type=heads#L84)

...

### Change 10 (Attempt)

At one point I tried to manually split the CSS into two files: a “critical” stylesheet that loaded right away, and a second file (App.css) that I preloaded and then turned into a stylesheet with rel="preload" and this.onload=null;this.rel='stylesheet'. The idea was to load only the essential styles first and defer the rest. This actually made things worse, the second CSS file still ended up on the critical path, and when it finished loading it changed the layout, which increased CLS and hurt LCP. After comparing Lighthouse results, it was better to let Vite handle the bundling and just have a single main stylesheet, instead of trying to override the bundler with a manual critical/non-critical split. 

Lead: David Hebert


# Results

## BEFORE PERFORMANCE ADJUSTMENTS

![Desktop lighthouse before](screenshots/desktop_lighthouse_before.png)
![Mobile lighthouse before](screenshots/mobile_lighthouse_before.png)

![Throttle before](screenshots/throttle_before.png)
![No throttle before](screenshots/no_throttle_before.png)

## AFTER PERFORMANCE ADJUSTMENTS

![Desktop lighthouse after](screenshots/desktop_lighthouse_after.png)
![Mobile lighthouse after](screenshots/mobile_lighthouse_after.png)

![Throttle after](screenshots/throttle_after.png)
![No throttle after](screenshots/no_throttle_after.png)

# Conclusion

Among all the changes made, the optimizations that had the biggest impact were the switch to Carto map tiles, the lazy loading of the Viewer component, and the additional improvements related to font loading and layout stability. The Carto tileset clearly improved map responsiveness. Tiles load in parallel across multiple subdomains, making panning and zooming feel much smoother. Lazy loading the 3D viewer also had a significant effect. It removed the heavy 3D libraries from the initial bundle, which greatly reduced the app’s first load time. Preloading the fonts ensured that when the CSS applied them, they were already downloaded. This reduced LCP and stopped visual jumps from unstyled text.

Other changes also played a role. Using an IntersectionObserver stopped the 3D viewer from running before it was truly needed. This cut down on main thread work during the initial paint. Adding a fixed width to the app prevented layout shifts caused by the viewer’s delayed load. Attempts to manually split the CSS into “critical” and “non critical” files actually harmed performance. The second file still blocked rendering and caused layout shifts. Lighthouse results showed that it was better to let Vite bundle everything into a single optimized stylesheet instead of trying to override the bundler with a custom split.

A surprising finding was how much of the initial load time came from the 3D viewer, even before the user scrolled to it. Moving it behind a lazy import and viewport based loading led to a bigger improvement than expected. It was also surprising how much faster the map became simply by switching to Carto. This was a network level change that noticeably improved smoothness.

In conclusion, these fixes taught us a few important lessons. First, even small network requests, like fonts or map tiles, can significantly affect performance. Second, lazy loading is very effective for isolating heavy components and preventing them from blocking the first paint. Finally, layout stability and CSS choices had great impact on LCP and CLS because small adjustments can change Lighthouse results by a lot. These improvements made the project load faster, feel smoother for user experience, and work across all devices (Mobile, desktop)...