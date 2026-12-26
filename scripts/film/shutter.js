/*
  The film's shutter (record.mjs). A real camera's picture is not one moment:
  its shutter stays open for half of the picture's time, and whatever moves
  meanwhile is smeared along its way. That smear is why cinema looks smooth.

  So the space is drawn several times for one picture, a little later each
  time, and the average of those drawings takes its place on the page, right
  over the space's own canvas. The average is taken of light, not of colour
  values, as on film: a bright edge that moves leaves a bright streak.
*/
(() => {
  if (window !== window.top) return;
  let set = null;

  const build = (own) => {
    const canvas = document.createElement("canvas");
    canvas.className = "film-shutter";
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    own.after(canvas);
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    gl.getExtension("EXT_color_buffer_float");
    const program = (body) => {
      const made = gl.createProgram();
      for (const [type, source] of [
        [
          gl.VERTEX_SHADER,
          `#version 300 es
          void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`,
        ],
        [
          gl.FRAGMENT_SHADER,
          `#version 300 es
          precision highp float;
          uniform sampler2D uMap;
          uniform float uShare;
          out vec4 color;
          vec3 light(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
          vec3 value(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
          float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
          void main() { ivec2 at = ivec2(gl_FragCoord.xy); ${body} }`,
        ],
      ]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(made, shader);
      }
      gl.linkProgram(made);
      if (!gl.getProgramParameter(made, gl.LINK_STATUS))
        throw new Error("The shutter is stuck.");
      return made;
    };
    const texture = () => {
      const made = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, made);
      for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
        gl.texParameteri(gl.TEXTURE_2D, name, gl.NEAREST);
      return made;
    };
    return {
      own,
      canvas,
      gl,
      add: program(
        "color = vec4(light(texelFetch(uMap, at, 0).rgb) * uShare, 1.);",
      ),
      show: program(
        "color = vec4(value(texelFetch(uMap, at, 0).rgb) + (grain(gl_FragCoord.xy) - .5) / 255., 1.);",
      ),
      picture: texture(),
      sum: texture(),
      frame: gl.createFramebuffer(),
      w: 0,
      h: 0,
    };
  };

  /** Lays one drawing of the space over the ones before it: the `i`th of
   *  `count`. The last one shows the average. */
  window.filmExpose = (i, count) => {
    const own = document.querySelector(".space canvas:not(.film-shutter)");
    if (!own) return;
    if (!set || set.own !== own) set = build(own);
    const { gl, canvas } = set;
    if (set.w !== own.width || set.h !== own.height) {
      set.w = canvas.width = own.width;
      set.h = canvas.height = own.height;
      gl.bindTexture(gl.TEXTURE_2D, set.sum);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA16F,
        set.w,
        set.h,
        0,
        gl.RGBA,
        gl.HALF_FLOAT,
        null,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, set.frame);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        set.sum,
        0,
      );
    }
    gl.viewport(0, 0, set.w, set.h);
    gl.bindTexture(gl.TEXTURE_2D, set.picture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      set.own,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, set.frame);
    if (i === 0) gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(set.add);
    gl.uniform1f(gl.getUniformLocation(set.add, "uShare"), 1 / count);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
    if (i < count - 1) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, set.sum);
    gl.useProgram(set.show);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
})();
