export type Rate = {
  source: string;
  url: string;
  rate: number;
  time: Date;
};

export type Scraper = {
  name: string;
  fetchRate: () => Promise<Rate>;
};
