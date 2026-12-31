# Security

Please report problems privately through **Security → Report a vulnerability** on GitHub, not in a
public issue.

How WorldLoom protects its users:

- The local server listens only on `127.0.0.1`, on a random port, and refuses requests without a
  token created at each launch.
- Everything read from a file or a language model is validated as data. None of it is run as code.
- Recipe ids cannot contain path characters, so they cannot reach files outside the library folder.
- Scenes and recipes stay on your computer.
