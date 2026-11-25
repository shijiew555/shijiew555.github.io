// Step-through figures.
// Markup: a <figure class="stepfig"> with an SVG and an <ol class="steps"> (one <li> per step).
// SVG elements with data-on="k" appear at step k. Elements with data-hot="k m" are highlighted at steps k and m.
// With JavaScript off, the figure shows every element (the final state) and every step as a list.
// With prefers-reduced-motion, the figure starts at the final step.
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll(".stepfig").forEach(function (fig) {
    var items = fig.querySelectorAll(".steps li");
    var els = fig.querySelectorAll("[data-on], [data-hot]");
    var n = items.length;
    var step = reduce ? n : 1;
    var timer = null;

    var bar = document.createElement("div");
    bar.className = "stepbar";
    bar.innerHTML =
      '<button type="button" data-act="prev" aria-label="Previous step">&larr; Back</button>' +
      '<button type="button" data-act="play">Play</button>' +
      '<button type="button" data-act="next" aria-label="Next step">Next &rarr;</button>' +
      '<span class="stepcount" aria-hidden="true"></span>';
    fig.querySelector(".steps").before(bar);
    var count = bar.querySelector(".stepcount");
    var play = bar.querySelector('[data-act="play"]');

    function show(s) {
      step = Math.max(1, Math.min(n, s));
      els.forEach(function (el) {
        if (el.dataset.on) el.classList.toggle("off", step < +el.dataset.on);
        if (el.dataset.hot) el.classList.toggle("hot", el.dataset.hot.split(" ").indexOf(String(step)) >= 0);
      });
      items.forEach(function (li, i) { li.hidden = i !== step - 1; });
      count.textContent = "step " + step + " of " + n;
      bar.querySelector('[data-act="prev"]').disabled = step === 1;
      bar.querySelector('[data-act="next"]').disabled = step === n;
    }

    function stop() {
      clearInterval(timer);
      timer = null;
      play.textContent = "Play";
    }

    bar.addEventListener("click", function (e) {
      var act = e.target.closest("button") && e.target.closest("button").dataset.act;
      if (act === "prev") { stop(); show(step - 1); }
      if (act === "next") { stop(); show(step + 1); }
      if (act === "play") {
        if (timer) return stop();
        if (step === n) show(1);
        play.textContent = "Pause";
        timer = setInterval(function () {
          if (step >= n) return stop();
          show(step + 1);
        }, 2600);
      }
    });

    fig.classList.add("js");
    show(step);
  });
})();
