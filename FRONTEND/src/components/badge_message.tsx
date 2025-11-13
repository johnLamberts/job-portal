type Props = {
  setClassName: string;
  hasNewMsg: boolean;
};
const BadgeMessage = ({ setClassName,hasNewMsg }: Props) => {
  return (
    <div className={`h-[9px]  w-[9px] bg-destructive rounded-full absolute ${setClassName} ${hasNewMsg ? '' : 'hidden'}`}>
      
    </div>
  );
};
export default BadgeMessage;
