const lightOf = (o) => {   // light state -> { state, side (+1 light on screen-right), warm (lamp / relief / morning), rimCol }; M is the board's LK.mood
  const st = o.light ?? "NIGHT", warm = st === "LAMP" || st === "RELIEF" || st === "MORNING";
  return { state: st, side: o.lampSide ?? 1, warm: warm ? 1 : 0, rimCol: st === "MORNING" ? M.mornDoor : M.amberRim, ...(o.lit ?? {}) };
};
