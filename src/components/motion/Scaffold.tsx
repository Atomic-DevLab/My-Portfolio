/**
 * The guide lines the intro and the scene cuts draw (D31), after the
 * construction lines in the "Three FUIs" reference: a horizon through the
 * centre, grown from a node (the intro's; a cut closes its covers on a
 * seam instead), two guides at the content's edges where the page's
 * halves are born, ticks across them and nodes where they cross. Positions and animations are in
 * boot.css and transitions.css; hidden at rest. Decoration only.
 */
export function Scaffold({ horizon = false }: { horizon?: boolean }) {
  return (
    <div aria-hidden="true" className="scaffold">
      {horizon && <span className="scaffold-origin" />}
      {horizon && <span className="scaffold-horizon" />}
      <span className="scaffold-guide scaffold-guide-l" />
      <span className="scaffold-guide scaffold-guide-r" />
      <span className="scaffold-tick scaffold-tick-a" />
      <span className="scaffold-tick scaffold-tick-b" />
      <span className="scaffold-tick scaffold-tick-c" />
      <span className="scaffold-tick scaffold-tick-d" />
      <span className="scaffold-node scaffold-node-l" />
      <span className="scaffold-node scaffold-node-r" />
    </div>
  );
}
