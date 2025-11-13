import { SVGProps, Ref, forwardRef } from "react";
const SvgComponent = (
  props: SVGProps<SVGSVGElement> & { svgHeight: number; svgWidth: number },
  ref: Ref<SVGSVGElement>,
) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    width={props.svgWidth}
    height={props.svgHeight}
    fill="none"
    ref={ref}
    {...props}
  >
    <path fill="url(#a3people)" d="M0 0h143v132H0z" />
    <defs>
      <pattern
        id="a3people"
        width={1}
        height={1}
        patternContentUnits="objectBoundingBox"
      >
        <use xlinkHref="#b3people" transform="scale(.007 .00758)" />
      </pattern>
      <image
        xlinkHref="data:image/png;base64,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"
        id="b3people"
        width={props.svgHeight}
        height={props.svgWidth}
        preserveAspectRatio="none"
      />
    </defs>
  </svg>
);
const ForwardRef = forwardRef(SvgComponent);
export { ForwardRef as ThreePeopleIcon };
