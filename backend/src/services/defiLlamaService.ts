import axios from 'axios';

export class DefiLlamaService {
  async getProtocolTVL(protocolSlug: string) {
    const response = await axios.get(
      `https://api.llama.fi/protocol/${protocolSlug}`
    );
    const data = response.data;
    const currentTvl = data.currentChainTvls?.['Arbitrum']
      // data.tvl is a historical series; the ML service needs a number
      || data.tvl?.at(-1)?.totalLiquidityUSD || 0;
    
    return {
      name: data.name,
      tvl: currentTvl,
      tvlChange24h: 0
    };
  }
}

export const defiLlamaService = new DefiLlamaService();