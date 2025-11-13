/*******************************************************************************
     VERSION     ROUND    DATE           PIC          DESCRIPTION
     100-00-01   1     2024.12.10     OFFSHORE-ARMAND       Initial Draft
     100-00-02   1     2025.04.11     OFFSHORE-ARMAND       for Scout message
		 100-00-02   2     2025.04.15     OFFSHORE-ARMAND       for Scout message
		 100-00-02   1     2025.04.24     OFFSHORE-ARMAND       for Scout message
		 100-00-01   1     2025.04.25     OFFSHORE-ARMAND       for private message
*******************************************************************************/
import { useEffect } from 'react';


import UIMessages from '@/components/Messages/Messages';
const ChatPage = () => {
  return (
    <UIMessages
      userType={"admin"}
    />
  );
};

export default ChatPage;
