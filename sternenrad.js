"use strict";

const Wheel = (() => {
  const radian = Math.PI / 180;
  const gold = "#e9c182";
  const pale = "#ffe2a5";
  const ink = "#081526";
  const zodiac = [
    "M18 34C18 27 17 4 9 4C1 4 1 14 6 16M18 34C18 27 19 4 27 4C35 4 35 14 30 16",
    "M3 3C10 3 8 13 18 13S26 3 33 3M18 13a10 10 0 1 1 0 20a10 10 0 1 1 0-20",
    "M4 3Q18 9 32 3M4 33Q18 27 32 33M11 5.3V30.7M25 5.3V30.7",
    "M33 8Q28 4 18 5T3 15a6 6 0 1 0 6-6q-4 0-6 6M3 28Q8 32 18 31t15-10a6 6 0 1 0-6 6q4 0 6-6",
    "M14 23a6 6 0 1 1-12 0a6 6 0 1 1 12 0C14 17 9 14 9 10C9-2 30 0 28 12C27 17 23 22 23 28C23 35 31 35 34 29",
    "M1 4Q5 4 5 10V27M5 10C8 2 14 1 14 10V27M14 10C17 2 23 1 23 10V24Q23 31 33 33M23 15Q33 3 33 16T17 33",
    "M2 29H34M2 22H13A10 10 0 1 1 23 22H34",
    "M1 4Q5 4 5 10V28M5 10C8 2 14 1 14 10V28M14 10C17 2 23 1 23 10V23Q23 33 34 28M29 25L34 28 32 33",
    "M4 32L32 4M14 4H32V22M6 12L24 30",
    "M1 8Q6 1 9 10L14 27Q16 3 20 4C25 4 16 28 27 28A6 6 0 1 0 22 19Q18 33 11 33",
    "M1 15L9 9 12 15 20 9 23 15 32 9 35 15M1 27L9 21 12 27 20 21 23 27 32 21 35 27",
    "M5 3C15 11 15 25 5 33M31 3C21 11 21 25 31 33M2 18H34"
  ].map(path => new Path2D(path));
  const moonMap = new Image();
  moonMap.src = "assets/mond.jpg";

  function polar(degree, radius) {
    return [Math.cos(degree * radian) * radius, Math.sin(degree * radian) * radius];
  }

  function renderer(canvas) {
    const ctx = canvas.getContext("2d");
    ctx.setTransform(2, 0, 0, 2, 720, 720);
    ctx.clearRect(-360, -360, 720, 720);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    function line(a, b, color, width = 1) {
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    function circle(radius, color, width = 1, position = [0, 0]) {
      ctx.beginPath();
      ctx.arc(...position, radius, 0, 2 * Math.PI);
      if (width === 0) {
        ctx.fillStyle = color;
        ctx.fill();
      } else {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      }
    }
    function haze(position, radius, color) {
      const gradient = ctx.createRadialGradient(...position, 0, ...position, radius);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, "transparent");
      circle(radius, gradient, 0, position);
    }
    function star(position, radius) {
      ctx.save();
      ctx.translate(...position);
      haze([0, 0], radius * 1.7, "#f5b04a49");
      ctx.fillStyle = pale;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(-radius * .15, 0);
        ctx.quadraticCurveTo(0, -radius * .23, 0, -radius);
        ctx.quadraticCurveTo(0, -radius * .23, radius * .15, 0);
        ctx.fill();
      }
      circle(Math.max(.9, radius * .12), "#fff5d5", 0);
      ctx.restore();
    }
    function symbol(index, position) {
      ctx.save();
      ctx.translate(...position);
      ctx.translate(-18, -18);
      ctx.lineWidth = 2.45;
      ctx.strokeStyle = "#ffda94";
      ctx.shadowColor = "#eaa14e70";
      ctx.shadowBlur = 12;
      ctx.stroke(zodiac[index]);
      ctx.restore();
    }

    function rim(origin) {
      circle(287, "#061324a8", 0);
      circle(312, "#ebc58368", .8);
      circle(296, "#ebc583cc", 1.25);
      circle(290, "#f4ce888c", .7);
      circle(285, "#f6ca83", 1.45);
      circle(217, "#f3ca86", 1.35);
      circle(211, "#eebc77a8", .75);
      circle(197, "#efc682ad", 1);
      for (let i = 0; i < 360; i++) {
        const angle = origin - i;
        const major = i % 5 === 0;
        const length = i % 10 === 0 ? 13 : major ? 9 : 5;
        line(polar(angle, 211), polar(angle, 211 - length), major ? gold : "#f7ca8790", major ? 1.05 : .65);
        if (i % 2 === 0) circle(major ? 1.6 : .88, "#f1c782c9", 0, polar(angle, 304));
        if (i % 30 === 0) {
          line(polar(angle,217), polar(angle,285), "#ecc786b8", 1);
          circle(3, gold, 0, polar(angle,285));
          circle(2, gold, 0, polar(angle,217));
          symbol(i / 30, polar(angle - 15, 251));
        }
      }
      for (let i = 0; i < 12; i++) {
        ctx.save();
        ctx.rotate(i * 30 * radian);
        const length = i % 3 === 0 ? 47 : 19;
        ctx.translate(0, -307);
        line([-length * .5, 0], [length * .5, 0], gold, .8);
        ctx.strokeStyle = gold;
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.moveTo(0, -length);
        ctx.lineTo(9, 0);
        ctx.lineTo(0, 20);
        ctx.lineTo(-9, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.scale(.73, 1);
        star([0, 0], length > 20 ? 21 : 12);
        ctx.restore();
      }
    }

    function moon() {
      const radius = 92;
      haze([-45, -19], 152, "#ffd27982");
      circle(radius, "#132234", 0);
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, 2 * Math.PI);
      ctx.clip();
      ctx.rotate(-.27);
      if (moonMap.naturalWidth) {
        // Map the visible hemisphere from the lunar longitude/latitude texture.
        const map = document.createElement("canvas");
        map.width = map.height = 480;
        const surface = map.getContext("2d");
        for (let y = 0; y < 480; y++) {
          const latitude = Math.asin((y - 239.5) / 240);
          const span = 240 * Math.cos(latitude);
          for (let x = -24; x < 24; x++) {
            const start = 240 + span * Math.sin(x * Math.PI / 48);
            const end = 240 + span * Math.sin((x + 1) * Math.PI / 48);
            surface.drawImage(moonMap, 1024 + x * 1024 / 48, 512 + latitude * 1024 / Math.PI,
              1024 / 48, 2, start, y, end - start + .55, 1);
          }
        }
        ctx.filter = "sepia(100%) saturate(145%) contrast(126%) brightness(112%)";
        ctx.drawImage(map, -radius, -radius, radius * 2, radius * 2);
        ctx.filter = "none";
      }
      const shadow = ctx.createRadialGradient(65,-3, 5, 65,-3, 134);
      shadow.addColorStop(0, "#041020fd");
      shadow.addColorStop(.67, "#081624f5");
      shadow.addColorStop(.785, "#0b1725ea");
      shadow.addColorStop(.83, "#271f21d0");
      shadow.addColorStop(.88, "#a26a2740");
      shadow.addColorStop(1, "#ffd48614");
      circle(100, shadow, 0);
      ctx.restore();
      circle(radius, "#ffd8948c", .85);
      circle(radius + 6, "#f3cd8377", .8);
    }

    function artwork() {
      rim(-75);
      let seed = 937;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      for (let i = 0; i < 1500; i++) {
        const radius = 93 + random() * 204;
        circle(.2 + random() ** 5 * 1.1, radius < 200 ? "#ffe2a4ac" : "#cdbc8e70", 0, polar(random() * 360, radius));
      }
      circle(181, "#f1c68375", .7);
      circle(142, "#f1c6836e", .6);
      circle(110, "#e6b665ac", 1);
      for (let i = 0; i < 240; i++) {
        const a = i * 1.5;
        const axis = i % 15 === 0;
        const length = axis ? (i % 30 === 0 ? 84 : 56) : 14 + random() * 28;
        line(polar(a,101), polar(a, 100 + length), axis ? "#f8d395cf" : "#f9c57b88", axis ? 1.05 : .67);
        if (i % 3 === 0) circle(1, gold, 0, polar(a, 187));
        if (axis) {
          line(polar(a - 2, 106), polar(a, 100 + length), "#ffdeaa82", .7);
          line(polar(a + 2, 106), polar(a, 100 + length), "#ffdeaa82", .7);
        }
      }
      for (const [angle, radius, size] of [[-90,174,13],[-45,167,8],[0,177,12],[45,167,7],[90,174,13],[135,167,8],[180,177,12],[225,167,7],[-24,148,5],[64,153,6],[193,157,6],[-110,149,5]]) {
        star(polar(angle,radius), size);
      }
      for (const [angle, distance, radius] of [[-66,153,9],[22.5,160,6],[116,155,8],[202.5,143,4]]) {
        const point = polar(angle, distance);
        const light = ctx.createRadialGradient(point[0]-radius/2,point[1]-radius/2,0,...point,radius);
        light.addColorStop(0,pale);
        light.addColorStop(.5,"#ac854c");
        light.addColorStop(1,ink);
        circle(radius,light,0,point);
        circle(radius,gold,.75,point);
      }
      moon();
      for (const [x,y,size] of [[-260,-222,11],[221,-249,8],[336,-105,6],[-341,82,6],[-239,240,7],[250,228,13],[46,-36,10],[22,31,5],[64,14,4]]) {
        star([x,y],size);
      }
    }

    function chart(data) {
      const origin = 180 + (data.asc ?? 0);
      rim(origin);
      circle(138, "#e5b7788c", .7);
      if (data.asc !== null) {
        line([-210,0], [196,0], gold, .8);
        line([-211,0], [-198,-5], pale, 2);
        line([-211,0], [-198,5], pale, 2);
      }
      const angles = data.points.map(p => origin - p.longitude);
      for (const {i,j,angle} of data.aspects) {
        const tone = {0: gold, 60:"#79c3ae", 90:"#de8d77", 120:"#7abace", 180:"#f2ad7b"}[angle];
        line(polar(angles[i],138), polar(angles[j],138), tone, 1.35);
      }
      // Separate close labels while leaving the position dots at their exact angles.
      const labels = angles.slice();
      for (let pass = 0; pass < 65; pass++) {
        for (const [i, a] of labels.entries()) {
          for (let j = i + 1; j < labels.length; j++) {
            const distance = ((labels[j] - a + 540) % 360) - 180;
            if (Math.abs(distance) < 12) {
              const shift = (distance < 0 ? -1 : 1) * (12 - Math.abs(distance)) / 2;
              labels[i] -= shift;
              labels[j] += shift;
            }
          }
        }
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "600 19px 'DM Sans', sans-serif";
      const names = tr(["So", "Mo", "Me", "Ve", "Ma", "Ju", "Sa", "Ur", "Ne", "Pl"],
        ["Со", "Лу", "Ме", "Ве", "Ма", "Юп", "Са", "Ур", "Не", "Пл"]);
      angles.forEach((angle, i) => {
        const position = polar(angle,138);
        const label = polar(labels[i],168);
        line(position, label, gold, .8);
        circle(4, pale, 0, position);
        circle(16, ink, 0, label);
        ctx.fillStyle = pale;
        ctx.fillText(names[i], ...label);
      });
    }
    return { artwork, chart };
  }

  function init(showSign) {
    const draw = renderer(document.getElementById("dial"));
    if (moonMap.complete) draw.artwork();
    else {
      moonMap.onload = draw.artwork;
      moonMap.onerror = draw.artwork;
    }
    Reading.signs.forEach((name, i) => {
      const button = document.createElement("button");
      const [x,y] = polar(-90 - i * 30, 251);
      button.style.left = (50 + x / 7.2) + "%";
      button.style.top = (50 + y / 7.2) + "%";
      button.setAttribute("aria-label", name);
      button.addEventListener("click", () => showSign(i));
      document.getElementById("sign-buttons").append(button);
    });
  }
  return { init, drawChart: data => renderer(document.getElementById("chart")).chart(data) };
})();
