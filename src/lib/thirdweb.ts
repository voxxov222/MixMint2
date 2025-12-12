import { createThirdwebClient } from 'thirdweb';
import { polygon, polygonAmoy } from 'thirdweb/chains';

// Create Thirdweb client
export const thirdwebClient = createThirdwebClient({
  clientId: 'a7a4db6fe5d7f4b95d28f3db3c5edf8e',
});

// Supported chains
export const supportedChains = [polygon, polygonAmoy];
