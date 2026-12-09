const exprOf = (pose, who) => ({ ...(who === "gogo" ? { open: 0.8 } : {}), ...(pose.expr && typeof pose.expr === "object" ? pose.expr : {}), ...(pose.talk ? { talk: pose.talk } : {}) });
function group(R, inner) { const at = R.at; return `<g transform="translate(${f(at.x ?? 0)},${f(at.y ?? 0)}) scale(${at.flip ? -1 : 1},1) rotate(${f(at.rot ?? 0)}) scale(${f(R.ku)})">${inner}</g>`; }
function setup(ch, pose, at) {
  at = { ...(pose.at ?? {}), ...at };
  const R = rig(ch, pose, at);
  IS = inkScale(R.ku); CUR = { who: ch.name }; R.Lt = lightOf(ch.o ?? {}); R.S = skinOf(R); arms(R);
  return R;
}
function drawFigureRaw(ch, pose = {}, at = {}) {
  const R = setup(ch, pose, at), who = ch.name, at2 = R.at, E = exprOf(pose, who), S = R.S;
  const farSide = R.face ? (R.depthOf("L") < 0 ? "L" : "R") : null, nearSide = farSide ? (farSide === "L" ? "R" : "L") : null;
  const cols = who === "girl" ? girlCols() : gogoCols(), lc = legCols(R), body = who === "girl" ? girlBody : gogoBody;
  const armOut = (Sd) => { const A = R.arms[Sd]; if (!A) return ""; const far = Sd === farSide; logArmHand(R, A, { under: far && Math.abs(Math.sin(R.tw)) > 0.5 }); return armSvg(R, A, cols, R.Lt, { far: far && Math.abs(Math.sin(R.tw)) > 0.5 }); };
  const legOrder = farSide ? [farSide, nearSide] : ["L", "R"];
  const legsSvg = legOrder.map((Sd) => legSvg(R, Sd, lc, R.Lt, { seated: pose.seated })).join("");
  if (!pose.noFeetLog && Math.abs(at2.rot ?? 0) < 20) for (const Sd of ["L", "R"]) logFoot({ owner: `${at2.owner ?? who}.${Sd}`, at: R.px(lp(R.legs[Sd].heel, R.legs[Sd].toe, 0.5)), planted: !pose.airFeet && !pose.seated, on: pose.airFeet ? undefined : at2.on });
  let s = "";
  if (at2.only) {   // partial draws for layered pairs: at.only = ["far" (the far arm), "core" (legs, body, neck, head), "near" (the near arm(s)), "armL" | "armR" (that arm alone)]
    const on = (k) => at2.only.includes(k);
    if (on("far") && farSide && R.arms[farSide]) s += armOut(farSide);
    if (on("core")) s += legsSvg + body(R) + neckSvg(R, R.Lt) + headSvg(R, E, R.Lt);
    if (on("near")) s += (nearSide ? [nearSide] : ["L", "R"]).filter((Sd) => R.arms[Sd]).map(armOut).join("");
    for (const Sd of ["L", "R"]) if (on("arm" + Sd) && R.arms[Sd]) s += armOut(Sd);
    logHeadOf(R);
    return group(R, s);
  }
  if (farSide && R.arms[farSide]) s += armOut(farSide);
  s += legsSvg + body(R);
  const near = nearSide ? [nearSide] : ["L", "R"], hiArm = (Sd) => R.arms[Sd] && R.arms[Sd].W[1] < R.headC[1] + R.F.ry;
  s += near.filter((Sd) => R.arms[Sd] && !hiArm(Sd)).map(armOut).join("") + neckSvg(R, R.Lt) + headSvg(R, E, R.Lt) + near.filter(hiArm).map(armOut).join("");
  logHeadOf(R);
  return group(R, s);
}
export function drawFigure(ch, pose = {}, at = {}) { return drawFigureRaw(ch, pose, at); }
