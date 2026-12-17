interface LastUpdatedProps {
  owner: string;
  repo: string;
  branch: string;
  className?: string;
}

const formatter = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Kolkata', // the server runs in UTC
});

async function getLastCommitDate({
  owner,
  repo,
  branch,
}: Omit<LastUpdatedProps, 'className'>) {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/commits?sha=${encodeURIComponent(branch)}&per_page=1`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          // Optional: raises the limit from 60 to 5,000 requests an hour
          ...(process.env.GITHUB_TOKEN && {
            Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
          }),
        },
        next: { revalidate: 3600 }, // refresh at most once an hour
      },
    );
    if (!res.ok) return null;

    const commits: { commit: { committer: { date: string } } }[] =
      await res.json();
    return commits[0]?.commit.committer.date ?? null;
  } catch {
    return null; // never break the home page over a timestamp
  }
}

export async function LastUpdated({ className, ...source }: LastUpdatedProps) {
  const date = await getLastCommitDate(source);
  if (!date) return null;

  return (
    <span className={className}>
      Last updated:{' '}
      <time dateTime={date}>{formatter.format(new Date(date))}</time> IST
    </span>
  );
}
