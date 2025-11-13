import { SVGProps, Ref, forwardRef } from "react";
const SvgComponent = (
  props: SVGProps<SVGSVGElement> & { svgHeight: number; svgWidth: number },
  ref: Ref<SVGSVGElement>,
) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    width={props.svgWidth * 3.4}
    height={props.svgHeight * 3.4}
    fill="none"
    ref={ref}
    {...props}
  >
    <path fill="url(#apaperwithmagnifyingglass)" d="M0 0h729v579H0z" />
    <defs>
      <pattern
        id="apaperwithmagnifyingglass"
        width={1}
        height={1}
        patternContentUnits="objectBoundingBox"
      >
        <use
          xlinkHref="#bpaperwithmagnifyingglass"
          transform="scale(.00467 .00588)"
        />
      </pattern>
      <image
        xlinkHref="data:image/png;base64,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"
        id="bpaperwithmagnifyingglass"
        width={props.svgWidth}
        height={props.svgHeight}
        preserveAspectRatio="none"
      />
    </defs>
  </svg>
);
const ForwardRef = forwardRef(SvgComponent);
export { ForwardRef as PaperWithMagnifyingGlass };
