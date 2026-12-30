export default async function handler(req, res) {
  const username = "Pranav-Sharma-Official";
  const base = `https://api.github.com/users/${username}`;

  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "PranavPortfolio",
  };

  try {
    const userRes = await fetch(base, { headers });

    if (!userRes.ok) throw new Error("GitHub unavailable");

    const user = await userRes.json();

    let stars = 0;
    let page = 1;

    while (true) {
      const response = await fetch(
        `${base}/repos?per_page=100&page=${page}`,
        { headers }
      );

      if (!response.ok) throw new Error("Repos unavailable");

      const repos = await response.json();

      stars += repos
        .filter((repo) => !repo.fork)
        .reduce((sum, repo) => sum + repo.stargazers_count, 0);

      if (repos.length < 100) break;
      page++;
    }

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=86400"
    );

    return res.status(200).json({
      repos: user.public_repos,
      followers: user.followers,
      stars,
    });

  } catch (error) {
    return res.status(502).json({
      error: error.message,
    });
  }
}
