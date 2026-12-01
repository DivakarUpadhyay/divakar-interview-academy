---
title: Effects and animations
slug: effects-and-animations
grade: Basic
priority: Medium
---

```js
$("#panel").hide(); $("#panel").show(); $("#panel").toggle();
$("#msg").fadeIn(300).delay(2000).fadeOut(300);
$("#menu").slideToggle("fast");
$("#box").animate({ left: "+=50px", opacity: 0.5 }, 400, "swing", () => console.log("done"));
$("#box").stop(true, true);     // stop queued animations
```

Modern alternative: CSS transitions/animations toggled with classes (`classList.toggle`), smoother (GPU) and easier to maintain.
