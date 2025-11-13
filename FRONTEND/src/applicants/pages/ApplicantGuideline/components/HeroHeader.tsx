import { Step } from "@mui/material";
import { useSprings, animated } from "@react-spring/web";
import { memo, useMemo, useState, useEffect } from "react";
import { useMediaQuery } from "react-responsive";
import { getImageSize } from "../ApplicantGuideline";

const HeroHeader = memo(() => {
    const isSmallScreen = useMediaQuery({ minWidth: 640 });
    const isMediumScreen = useMediaQuery({ minWidth: 768 });

    const sizes = useMemo(
        () => getImageSize(isMediumScreen, isSmallScreen),
        [isMediumScreen, isSmallScreen]
    );

    const stepsData = useMemo(
        () => [
            {
                svg: (
                    <img
                        src={step1}
                        className={`w-${sizes.large} mix-blend-darken`}
                        loading="lazy"
                        width={sizes.large * 4}
                        height={sizes.large * 4}
                        alt="Step 1"
                    />
                ),
                headerText: "STEP 1",
                description: "Create your Resume for Bilingual Post",
            },
            {
                svg: (
                    <img
                        src={step2}
                        className={`w-${sizes.large} mix-blend-darken`}
                        loading="lazy"
                        width={sizes.large * 4}
                        height={sizes.large * 4}
                        alt="Step 2"
                    />
                ),
                headerText: "STEP 2",
                description: "Browse Bilingual Jobs",
            },
            {
                svg: (
                    <img
                        src={step3}
                        className={`w-${sizes.small} mix-blend-darken`}
                        loading="lazy"
                        width={sizes.small * 4}
                        height={sizes.small * 4}
                        alt="Step 3"
                    />
                ),
                headerText: "STEP 3",
                description: "Apply to as many jobs as you can!",
            },
            {
                svg: (
                    <img
                        src={step4}
                        className={`w-${sizes.large} mix-blend-darken`}
                        loading="lazy"
                        width={sizes.large * 4}
                        height={sizes.large * 4}
                        alt="Step 4"
                    />
                ),
                headerText: "STEP 4",
                description: "Be Invited for Interviews",
            },
            {
                svg: (
                    <img
                        src={step5}
                        className={`w-${sizes.large} mix-blend-darken`}
                        loading="lazy"
                        width={sizes.large * 4}
                        height={sizes.large * 4}
                        alt="Step 5"
                    />
                ),
                headerText: "STEP 5",
                description: "Get hired and start your Bilingual Career!",
            },
        ],
        [sizes]
    );

    const [featureStep, setFeatureStep] = useState<number>(0);

    const initSpringVal = useMemo(
        () => (isMediumScreen ? "300px" : isSmallScreen ? "200px" : "150px"),
        [isMediumScreen, isSmallScreen]
    );

    const [springs, springsApi] = useSprings(stepsData.length, () => ({
        from: {
            height: initSpringVal,
            width: initSpringVal,
        },
    }));

    const AnimatedStep = animated(Step);

    // Memoize animation values
    const animationConfig = useMemo(
        () => ({
            from: {
                height: isMediumScreen ? "300px" : isSmallScreen ? "200px" : "150px",
                width: isMediumScreen ? "300px" : isSmallScreen ? "200px" : "150px",
            },
            to: {
                height: isMediumScreen ? "350px" : isSmallScreen ? "220px" : "160px",
                width: isMediumScreen ? "350px" : isSmallScreen ? "220px" : "160px",
            },
            reset: {
                height: isMediumScreen ? "300px" : isSmallScreen ? "200px" : "150px",
                width: isMediumScreen ? "300px" : isSmallScreen ? "200px" : "150px",
            },
        }),
        [isMediumScreen, isSmallScreen]
    );

    useEffect(() => {
        const interv = setInterval(() => {
            setFeatureStep((prev) => (prev === 4 ? 0 : prev + 1));

            springsApi.current[featureStep].start({
                from: animationConfig.from,
                to: async (next) => {
                    await next(animationConfig.to);
                    await next(animationConfig.reset);
                },
            });
        }, 2000);

        return () => clearInterval(interv);
    }, [featureStep, animationConfig, springsApi]);

    useEffect(() => {
        springsApi.stop();
        springsApi.start({
            from: { height: initSpringVal, width: initSpringVal },
            reset: true,
        });
    }, [initSpringVal, springsApi]);

    return (
        <section className="relative">
            <div
                className="absolute inset-0 bg-no-repeat bg-cover opacity-20 bg-[center_bottom] xs:bg-[center_bottom_-24rem] z-[-1]"
                style={{ backgroundImage: `url(${topBg})` }}
                aria-hidden="true"
            />
            <div className="flex flex-col gap-4 items-center">
                <div className="flex flex-col gap-1 mt-2">
                    <p className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl 2xl:text-6xl text-center font-extrabold text-green-800 drop-shadow-lg">
                        Apply for Unlimited Bilingual Jobs
                    </p>
                    <div className="text-sm sm:text-md md:text-lg text-center">
                        <p>
                            At Bilingual jobs, we help every jobseeker land a language
                            specific role with their language as a power tool.
                        </p>
                        <p>
                            Choose jobs that align with your Language fluency, Work experience
                            & preferences. We help from resume creation to job recommendation.
                        </p>
                    </div>
                    <p className="text-xl sm:text-2xl md:text-3xl xl:text-4xl text-amber-600 font-bold text-center">
                        5 Simple Steps to Find Your Job Today!
                    </p>
                </div>
                <div className="grid grid-cols-2 md:flex md:flex-row gap-2 h-[500px] sm:h-[700px] md:h-[400px] items-center">
                    {springs.map((style, index) => (
                        <AnimatedStep
                            key={index}
                            style={style}
                            svg={stepsData[index].svg}
                            description={stepsData[index].description}
                            headerText={stepsData[index].headerText}
                        />
                    ))}
                </div>
                <HeroButtons />
            </div>
        </section>
    );
});
