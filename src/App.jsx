import { useState, useEffect, useMemo } from "react";
import { ethers } from "ethers";
import {
  Wallet,
  FileDown,
  Briefcase,
  Code,
  Cpu,
  Network,
  Signature,
  Search,
  ExternalLink,
  LogIn,
  LogOut,
  Github,
  Linkedin,
} from "lucide-react";

/* -----------------------------
   Minimal UI primitives
----------------------------- */
const Card = ({ children, className = "" }) => (
  <div className={`rounded-xl border shadow p-6 bg-white ${className}`}>{children}</div>
);

const Button = ({ children, className = "", as: As = "button", ...props }) => (
  <As
    className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 ${className}`}
    {...props}
  >
    {children}
  </As>
);

const GhostButton = ({ children, className = "", as: As = "button", ...props }) => (
  <As
    className={`inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border hover:bg-gray-50 ${className}`}
    {...props}
  >
    {children}
  </As>
);

const Input = (props) => (
  <input {...props} className={`w-full rounded-lg border px-3 py-2 text-sm ${props.className || ""}`} />
);

const Label = ({ children }) => (
  <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">{children}</label>
);

const Badge = ({ children, className = "" }) => (
  <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs ${className}`}>{children}</span>
);

/* -----------------------------
   Section Wrapper
----------------------------- */
const Section = ({ id, title, subtitle, icon: Icon, children }) => (
  <section id={id} className="py-20 px-6 md:px-12">
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center mb-8">
        {Icon && <Icon className="w-7 h-7 text-blue-600 mr-3" />}
        <div>
          <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
          {subtitle && <p className="text-gray-600 mt-1">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  </section>
);

/* -----------------------------
   Ethereum hook (provider + signer)
----------------------------- */
const useEthereum = () => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [address, setAddress] = useState("");
  const [balance, setBalance] = useState("0.0");
  const [chainId, setChainId] = useState(null);
  const [networkName, setNetworkName] = useState("");
  const hasProvider = typeof window !== "undefined" && !!window.ethereum;

  useEffect(() => {
    if (!hasProvider) return;
    const eth = window.ethereum;
    const p = new ethers.BrowserProvider(eth);
    setProvider(p);

    const syncState = async () => {
      try {
        const accounts = await eth.request({ method: "eth_accounts" });
        const addr = accounts?.[0] || "";
        setAddress(addr);
        const net = await p.getNetwork();
        setChainId(Number(net.chainId));
        setNetworkName(net.name || "");
        if (addr) {
          const bal = await p.getBalance(addr);
          setBalance(ethers.formatEther(bal));
          const s = await p.getSigner();
          setSigner(s);
        } else {
          setSigner(null);
          setBalance("0.0");
        }
      } catch {}
    };

    const onAccounts = () => syncState();
    const onChain = () => syncState();
    eth.on?.("accountsChanged", onAccounts);
    eth.on?.("chainChanged", onChain);
    syncState();
    return () => {
      eth.removeListener?.("accountsChanged", onAccounts);
      eth.removeListener?.("chainChanged", onChain);
    };
  }, [hasProvider]);

  const connect = async () => {
    if (!hasProvider) throw new Error("MetaMask not detected");
    const eth = window.ethereum;
    const p = new ethers.BrowserProvider(eth);
    const accounts = await eth.request({ method: "eth_requestAccounts" });
    const addr = accounts?.[0] || "";
    setAddress(addr);
    const net = await p.getNetwork();
    setChainId(Number(net.chainId));
    setNetworkName(net.name || "");
    const bal = await p.getBalance(addr);
    setBalance(ethers.formatEther(bal));
    const s = await p.getSigner();
    setSigner(s);
    setProvider(p);
  };

  const disconnect = () => {
    setSigner(null);
    setAddress("");
    setBalance("0.0");
  };

  return { provider, signer, address, balance, chainId, networkName, hasProvider, connect, disconnect };
};

/* -----------------------------
   Utilities
----------------------------- */
const compact = (addr) => (addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : "");
const parseJsonStrict = (text) => {
  const t = (text || "").trim();
  if (!t) throw new Error("Empty JSON");
  return JSON.parse(t);
};

/* -----------------------------
   Hero
----------------------------- */
const Hero = ({ onConnect, address }) => (
  <section className="min-h-[70vh] flex flex-col justify-center items-center text-center bg-gradient-to-b from-blue-50 to-white px-6">
    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
      Hi, I’m Carl — Cloud, Cyber & Blockchain Enthusiast
    </h1>
    <p className="text-base md:text-lg text-gray-700 max-w-2xl mb-6">
      I’ve transitioned into IT, building strong foundations in <strong>Cybersecurity, Blockchain, and Cloud
      Technologies</strong>. This site showcases my skills, projects, and journey so far.
    </p>
    {!address ? (
      <Button onClick={onConnect}><Wallet className="w-5 h-5" /> Connect Wallet</Button>
    ) : (
      <Badge className="border-green-500">Connected: {compact(address)}</Badge>
    )}
  </section>
);

/* -----------------------------
   About / Skills / Experience
----------------------------- */
const About = () => (
  <Section id="about" title="About Me" icon={Briefcase}>
    <Card>
      <p className="text-gray-700 leading-relaxed">
        With over 15 years of leadership and hospitality management experience, I decided to transition into IT by completing
        diplomas in <strong>Cybersecurity (Network & Systems Security)</strong> and <strong>Computer Science (Blockchain)</strong>.
        I now focus on <strong>Web3, Distributed Systems, and Secure Software Development</strong>.
      </p>
    </Card>
  </Section>
);

const Skills = () => (
  <Section id="skills" title="Core Skills" subtitle="What I bring to the table" icon={Code}>
    <div className="grid md:grid-cols-3 gap-6">
      {[
        "Cybersecurity",
        "Blockchain (Ethereum, Solidity)",
        "Smart Contract Development",
        "Cloud Computing",
        "Distributed Systems",
        "Web Development (React, Node.js)",
        "Team Leadership",
        "Problem-Solving",
        "API Integration",
      ].map((skill) => (
        <Card key={skill}><p className="font-semibold text-gray-800">{skill}</p></Card>
      ))}
    </div>
  </Section>
);

const Experience = () => (
  <Section id="experience" title="Experience" subtitle="Career highlights" icon={Briefcase}>
    <div className="space-y-6">
      <Card>
        <h3 className="font-bold text-xl mb-2">Hospitality Leadership → IT Transition</h3>
        <p className="text-gray-700">
          Managed high-profile venues in Dublin and Sydney before moving into technology. Developed strong
          organisational, problem-solving, and client-facing skills that now apply to IT projects.
        </p>
      </Card>
      <Card>
        <h3 className="font-bold text-xl mb-2">Technical Projects</h3>
        <p className="text-gray-700">
          Built applications in Java, Node.js, Solidity, and React, including a <strong>Smart City gRPC system</strong>,
          <strong> ChainRelief DApp</strong>, and a <strong>Wedding Management System</strong>. I focus on distributed
          systems, security, and blockchain transparency.
        </p>
      </Card>
    </div>
  </Section>
);

/* -----------------------------
   Web3 Panel (Wallet + Proof + Contract Inspector)
----------------------------- */
const Web3Panel = () => {
  const { provider, signer, address, balance, chainId, networkName, hasProvider, connect, disconnect } = useEthereum();

  // Signed proof
  const [profile, setProfile] = useState({ name: "", headline: "", skills: "Solidity, Ethers.js, React" });
  const [signature, setSignature] = useState("");
  const [recovered, setRecovered] = useState("");
  const [sigError, setSigError] = useState("");

  const signMessage = async () => {
    setSigError("");
    try {
      if (!signer) throw new Error("Connect your wallet first");
      const ts = new Date().toISOString();
      const msg = `Proof-of-Skills (Ireland)
Name: ${profile.name}
Headline: ${profile.headline}
Skills: ${profile.skills}
Wallet: ${address}
Timestamp: ${ts}`;
      const sig = await signer.signMessage(msg);
      setSignature(sig);
      localStorage.setItem("proof_signature", sig);
      localStorage.setItem("proof_payload", msg);
      setRecovered(ethers.verifyMessage(msg, sig));
    } catch (e) {
      setSigError(e.message || String(e));
    }
  };

  // Contract inspector
  const [abiText, setAbiText] = useState('[{"inputs":[],"name":"name","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"}]');
  const [contractAddress, setContractAddress] = useState("");
  const [funcName, setFuncName] = useState("name");
  const [funcArgs, setFuncArgs] = useState("[]");
  const [callResult, setCallResult] = useState("");
  const [callError, setCallError] = useState("");
  const [loadingCall, setLoadingCall] = useState(false);

  const doCall = async () => {
    setCallError("");
    setCallResult("");
    try {
      if (!provider) throw new Error("Provider not available");
      if (!ethers.isAddress(contractAddress)) throw new Error("Invalid contract address");
      setLoadingCall(true);
      const abi = parseJsonStrict(abiText);
      const iface = new ethers.Interface(abi);
      const args = funcArgs.trim() ? parseJsonStrict(funcArgs) : [];
      const data = iface.encodeFunctionData(funcName, args);
      const res = await provider.call({ to: contractAddress, data });
      const decoded = iface.decodeFunctionResult(funcName, res);
      setCallResult(JSON.stringify(decoded, null, 2));
    } catch (e) {
      setCallError(e.message || String(e));
    } finally {
      setLoadingCall(false);
    }
  };

  // Optional: easy network switch to Sepolia
  const switchToSepolia = async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0xAA36A7" }], // Sepolia
      });
    } catch (e) {
      if (e.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: "0xAA36A7",
            chainName: "Sepolia",
            nativeCurrency: { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
            rpcUrls: ["https://rpc.sepolia.org"],
            blockExplorerUrls: ["https://sepolia.etherscan.io"],
          }],
        });
      }
    }
  };

  return (
    <Section
      id="web3"
      title="Web3 Wallet & Tools"
      subtitle="Connect MetaMask, sign a proof-of-skills, and query smart contracts (read-only)."
      icon={Network}
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Wallet */}
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-lg">Wallet</h3>
              <p className="text-sm text-gray-600">MetaMask connection & chain details</p>
            </div>
            {address ? (
              <div className="flex gap-2">
                <GhostButton onClick={switchToSepolia}>Switch to Sepolia</GhostButton>
                <GhostButton onClick={disconnect}><LogOut className="w-4 h-4" /> Disconnect</GhostButton>
              </div>
            ) : (
              <Button onClick={connect}><LogIn className="w-4 h-4" /> Connect</Button>
            )}
          </div>
          <div className="mt-3 space-y-1 text-sm">
            <div><span className="text-gray-500">Status:</span> {hasProvider ? "MetaMask detected" : "MetaMask not found"}</div>
            <div><span className="text-gray-500">Address:</span> {address ? <Badge>{compact(address)}</Badge> : "—"}</div>
            <div><span className="text-gray-500">Network:</span> {chainId ? `${networkName} (#${chainId})` : "—"}</div>
            <div><span className="text-gray-500">Balance:</span> {address ? `${Number(balance).toFixed(4)} ETH` : "—"}</div>
          </div>
          <p className="text-[11px] text-gray-500 mt-3">Tip: use “Switch to Sepolia” for testing.</p>
        </Card>

        {/* Signed Proof-of-Skills */}
        <Card>
          <h3 className="font-semibold text-lg">Signed Proof-of-Skills</h3>
          <div className="grid gap-2 mt-3">
            <div>
              <Label>Name</Label>
              <Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} placeholder="Your name" />
            </div>
            <div>
              <Label>Headline</Label>
              <Input value={profile.headline} onChange={(e) => setProfile({ ...profile, headline: e.target.value })} placeholder="Cloud • Cyber • Blockchain" />
            </div>
            <div>
              <Label>Key Skills (comma separated)</Label>
              <Input value={profile.skills} onChange={(e) => setProfile({ ...profile, skills: e.target.value })} />
            </div>
            <div className="flex gap-2 mt-1">
              <Button onClick={signMessage} disabled={!address}><Signature className="w-4 h-4" /> Sign</Button>
              <GhostButton onClick={() => setSignature(localStorage.getItem("proof_signature") || "")}>Load Saved</GhostButton>
            </div>
            {sigError && <p className="text-sm text-red-600">{sigError}</p>}
            {signature && (
              <div className="mt-2">
                <Label>Signature</Label>
                <pre className="text-[11px] whitespace-pre-wrap break-all p-3 rounded-lg border bg-gray-50 max-h-32 overflow-auto">{signature}</pre>
                <p className="text-[11px] text-gray-600 mt-1">Recovered for: {recovered ? compact(recovered) : "—"}</p>
              </div>
            )}
          </div>
        </Card>

        {/* Contract Inspector */}
        <Card>
          <h3 className="font-semibold text-lg">Smart Contract Inspector</h3>
          <p className="text-xs text-gray-600">Paste a JSON ABI (view function), address, and call the function.</p>
          <div className="grid gap-2 mt-2">
            <div>
              <Label>Contract Address</Label>
              <Input value={contractAddress} onChange={(e) => setContractAddress(e.target.value)} placeholder="0x…" />
            </div>
            <div>
              <Label>Function Name</Label>
              <Input value={funcName} onChange={(e) => setFuncName(e.target.value)} placeholder="name" />
            </div>
            <div>
              <Label>Function Args (JSON)</Label>
              <Input value={funcArgs} onChange={(e) => setFuncArgs(e.target.value)} placeholder='[] or ["0xabc...",123]' />
            </div>
            <div>
              <Label>ABI (JSON)</Label>
              <textarea className="w-full rounded-lg border px-3 py-2 text-xs h-28" value={abiText} onChange={(e) => setAbiText(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <Button onClick={doCall} disabled={loadingCall}><Cpu className="w-4 h-4" /> {loadingCall ? "Calling…" : "Call"}</Button>
              <GhostButton onClick={() => { setCallResult(""); setCallError(""); }}>Clear</GhostButton>
            </div>
            {callError && <p className="text-sm text-red-600">{callError}</p>}
            {callResult && (
              <div>
                <Label>Result</Label>
                <pre className="text-[11px] whitespace-pre-wrap break-all p-3 rounded-lg border bg-gray-50 max-h-32 overflow-auto">{callResult}</pre>
              </div>
            )}
          </div>
        </Card>
      </div>
    </Section>
  );
};

/* -----------------------------
   Projects
----------------------------- */
const Projects = () => (
  <Section id="projects" title="Projects" icon={Code}>
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <h3 className="font-bold text-lg mb-2">ChainRelief DApp</h3>
        <p className="text-gray-700">
          A blockchain-based platform improving transparency in charitable donations.
          Built with <strong>Solidity, React, Ethers.js, and Vercel</strong>.
        </p>
      </Card>
      <Card>
        <h3 className="font-bold text-lg mb-2">Smart City Platform</h3>
        <p className="text-gray-700">
          Distributed microservices in Node.js with gRPC for real-time transport telemetry and access control.
        </p>
      </Card>
    </div>
  </Section>
);

/* -----------------------------
   Opportunities (GitHub + StackOverflow)
----------------------------- */
const Opportunities = () => {
  const [githubUser, setGithubUser] = useState("");
  const [repos, setRepos] = useState([]);
  const [loadingRepos, setLoadingRepos] = useState(false);

  const [web3Top, setWeb3Top] = useState([]);
  const [loadingTop, setLoadingTop] = useState(true);

  const [soQs, setSoQs] = useState([]);
  const [loadingSO, setLoadingSO] = useState(true);

  const fetchRepos = async (u) => {
    if (!u) return;
    setLoadingRepos(true);
    try {
      const r = await fetch(`https://api.github.com/users/${u}/repos?per_page=12&sort=updated`);
      const j = await r.json();
      setRepos(Array.isArray(j) ? j : []);
    } catch {
      setRepos([]);
    } finally {
      setLoadingRepos(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(
          "https://api.github.com/search/repositories?q=topic:blockchain%20language:solidity&sort=stars&order=desc&per_page=8"
        );
        const j = await r.json();
        setWeb3Top(Array.isArray(j.items) ? j.items : []);
      } catch {
        setWeb3Top([]);
      } finally {
        setLoadingTop(false);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(
          "https://api.stackexchange.com/2.3/questions?order=desc&sort=activity&tagged=blockchain;ethereum;solidity&site=stackoverflow&pagesize=8"
        );
        const j = await r.json();
        setSoQs(Array.isArray(j.items) ? j.items : []);
      } catch {
        setSoQs([]);
      } finally {
        setLoadingSO(false);
      }
    })();
  }, []);

  return (
    <Section
      id="opportunities"
      title="Opportunities & Open-Source"
      subtitle="Live data from GitHub and Stack Overflow."
      icon={Briefcase}
    >
      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h3 className="font-semibold text-lg">Showcase Your GitHub</h3>
              <p className="text-sm text-gray-600">Enter your username to display your latest repositories.</p>
            </div>
            <div className="flex items-center gap-2">
              <Input
                placeholder="Your GitHub username"
                value={githubUser}
                onChange={(e) => setGithubUser(e.target.value)}
              />
              <Button onClick={() => fetchRepos(githubUser)}><Search className="w-4 h-4" /> Load</Button>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {loadingRepos && Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse h-36 rounded-xl border bg-gray-50" />
            ))}
            {!loadingRepos && repos.map((r) => (
              <a key={r.id} href={r.html_url} target="_blank" rel="noreferrer" className="group">
                <div className="rounded-xl border p-4 h-full hover:shadow-md">
                  <div className="flex items-start justify-between">
                    <div className="font-medium group-hover:underline line-clamp-1">{r.name}</div>
                    <ExternalLink className="w-4 h-4" />
                  </div>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">{r.description || "No description"}</p>
                  <div className="mt-3 flex items-center gap-3 text-xs text-gray-600">
                    <span>★ {r.stargazers_count}</span>
                    <span>⑂ {r.forks_count}</span>
                    {r.language && <Badge>{r.language}</Badge>}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-lg">Trending Web3 Repos</h3>
          <p className="text-sm text-gray-600">From GitHub (Solidity • Blockchain)</p>
          <div className="mt-3 space-y-3">
            {loadingTop && Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse h-14 rounded-xl border bg-gray-50" />
            ))}
            {!loadingTop && web3Top.map((it) => (
              <a key={it.id} href={it.html_url} target="_blank" rel="noreferrer" className="group block">
                <div className="rounded-xl border p-3 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="font-medium group-hover:underline line-clamp-1">{it.full_name}</div>
                    <span className="text-xs text-gray-600">★ {it.stargazers_count}</span>
                  </div>
                  <p className="text-xs text-gray-600 line-clamp-2">{it.description}</p>
                </div>
              </a>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-8">
        <h3 className="font-semibold text-lg">Active Q&A (Blockchain • Ethereum • Solidity)</h3>
        <p className="text-sm text-gray-600">From Stack Overflow – prompts for learning or helping others.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-3">
          {loadingSO && Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse h-20 rounded-xl border bg-gray-50" />
          ))}
          {!loadingSO && soQs.map((q) => (
            <a key={q.question_id} href={q.link} target="_blank" rel="noreferrer" className="group">
              <div className="rounded-xl border p-4 h-full hover:shadow-md">
                <div className="text-sm font-medium group-hover:underline line-clamp-2">{q.title}</div>
                <div className="mt-2 text-xs text-gray-600 flex items-center gap-3">
                  <span>Score: {q.score}</span>
                  <span>Answers: {q.answer_count}</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </Card>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { name: "IrishJobs.ie", url: "https://www.irishjobs.ie/" },
          { name: "LinkedIn Jobs (IE)", url: "https://www.linkedin.com/jobs/search/?keywords=blockchain&location=Ireland" },
          { name: "Indeed IE", url: "https://ie.indeed.com/jobs?q=cloud+cybersecurity+blockchain&l=Ireland" },
          { name: "Govt. Public Jobs", url: "https://www.publicjobs.ie/" },
        ].map((j) => (
          <a key={j.name} href={j.url} target="_blank" rel="noreferrer" className="group">
            <div className="rounded-xl border p-4 flex items-center justify-between hover:bg-gray-50">
              <div className="font-medium group-hover:underline">{j.name}</div>
              <ExternalLink className="w-4 h-4" />
            </div>
          </a>
        ))}
      </div>
    </Section>
  );
};

/* -----------------------------
   Contact
----------------------------- */
const Contact = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [cvUrl, setCvUrl] = useState("");
  const [cvVerified, setCvVerified] = useState(false);

  useEffect(() => {
    try {
      const u = localStorage.getItem("cv_ipfs_url") || "";
      const v = localStorage.getItem("cv_verified") === "true";
      setCvUrl(u);
      setCvVerified(v);
    } catch {}
  }, []);

  const mailto = useMemo(() => {
    const subj = encodeURIComponent("Career enquiry via Web3 Careers IE");
    const body = encodeURIComponent(`Name: ${name}
Email: ${email}

${message}`);
    return `mailto:example@example.com?subject=${subj}&body=${body}`;
  }, [name, email, message]);

  const gatewayUrl = useMemo(() => {
    if (!cvUrl) return "";
    if (cvUrl.startsWith("ipfs://")) {
      const m = cvUrl.match(/^ipfs:\/\/([^/]+)(\/.*)?$/);
      if (!m) return cvUrl;
      const cid = m[1];
      const path = m[2] || "";
      return `https://gateway.pinata.cloud/ipfs/${cid}${path}`;
    }
    return cvUrl;
  }, [cvUrl]);

  return (
    <Section id="contact" title="Get In Touch" subtitle="Let’s connect" icon={FileDown}>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="text-left lg:col-span-2">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@domain.ie" />
            </div>
            <div className="sm:col-span-2">
              <Label>Message</Label>
              <textarea className="w-full rounded-lg border px-3 py-2 text-sm h-32" value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            <div className="sm:col-span-2 flex gap-2">
              <Button as="a" href={mailto}><FileDown className="w-4 h-4" /> Email</Button>
              <GhostButton as="a" href="https://www.linkedin.com/in/" target="_blank" rel="noreferrer"><Linkedin className="w-4 h-4" /> LinkedIn</GhostButton>
              <GhostButton as="a" href="https://github.com/carlmcq" target="_blank" rel="noreferrer"><Github className="w-4 h-4" /> GitHub</GhostButton>
            </div>
          </div>
        </Card>
        <Card>
          <h3 className="font-semibold mb-1">CV & Extras</h3>
          <p className="text-sm text-gray-600">Your CV download will unlock when verified.</p>
          <div className="mt-3 flex flex-col gap-2">
            <Button as="a" href={gatewayUrl || "#"} onClick={(e) => { if (!gatewayUrl || !cvVerified) e.preventDefault(); }} disabled={!gatewayUrl || !cvVerified}>
              <FileDown className="w-4 h-4" /> Download CV (IPFS)
            </Button>
            {!cvVerified && (
              <p className="text-xs text-amber-600">Upload & verify your CV in the earlier workflow (optional).</p>
            )}
            {gatewayUrl && <p className="text-xs text-gray-600 break-all">Link: {gatewayUrl}</p>}
          </div>
        </Card>
      </div>
    </Section>
  );
};

/* -----------------------------
   Root App
----------------------------- */
export default function App() {
  const { address, connect } = useEthereum();

  return (
    <div className="font-sans">
      <Hero onConnect={connect} address={address} />
      <About />
      {/* Removed Verified-CV/IPFS section */}
      <Skills />
      <Experience />
      <Web3Panel />
      <Projects />
      <Opportunities />
      <Contact />
    </div>
  );
}
