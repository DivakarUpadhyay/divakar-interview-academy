---
title: Including jQuery and document ready
slug: including-jquery-and-document-ready
grade: Basic
priority: High
---

```html
<script src="https://code.jquery.com/jquery-3.7.1.min.js"
        integrity="sha256-/JqT3SQfawRcv/BIHPThkBvs0OEvtFFmqPF/lYI/Cxo=" crossorigin="anonymous"></script>
<script>
  $(function () {                      // shorthand for $(document).ready(function () { ... })
    $("#greeting").text("DOM is ready");
  });

  jQuery(function ($) {                // safe '$' even if another library uses it (with $.noConflict())
    // ...
  });
</script>
```

`$(document).ready()` fires when the DOM is ready; `window.onload` waits for images and other resources. If the script is placed at the end of `<body>` or uses `defer`, the DOM is already parsed.
