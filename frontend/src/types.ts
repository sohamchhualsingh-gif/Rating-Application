export interface PollOption {
  id: string;
  pollId: string;
  optionText: string;
  voteCount: number;
}

export interface Poll {
  id: string;
  title: string;
  description: string;
  createdAt: string; // ISO string
}

export interface PollWithResults extends Poll {
  options: PollOption[];
  totalVotes: number;
}

export interface DashboardStats {
  totalPolls: number;
  totalVotes: number;
  mostPopularPoll: (PollWithResults & { voteCount: number }) | null;
  recentPolls: PollWithResults[];
}
