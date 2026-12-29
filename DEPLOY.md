# Connect, deploy and run alexandrutone.com

The site runs on one AWS Lightsail instance (Ubuntu 24.04, 512 MB). MySQL, Gunicorn and Caddy run
directly on it, without Docker.

Replace these placeholders in the commands below:

| Placeholder | Meaning |
|-------------|---------|
| `<SERVER_IP>` | The instance's static IP (Lightsail → instance → Networking) |
| `<KEY.pem>` | The SSH key file of the instance, kept in `~/.ssh`, never in the project |

Each block says where to run it. A server prompt looks like `ubuntu@ip-...`.

## Connect

On your machine:

```bash
chmod 600 ~/.ssh/<KEY.pem>     # once
export SSH_OPTS="-i $HOME/.ssh/<KEY.pem> -o IdentitiesOnly=yes"
ssh $SSH_OPTS ubuntu@<SERVER_IP>
```

`export` lasts only for that terminal. To skip it for `ssh`, add this to `~/.ssh/config`
(`deploy/push.sh` uses it too):

```
Host alexandrutone.com <SERVER_IP>
  User ubuntu
  IdentityFile ~/.ssh/<KEY.pem>
  IdentitiesOnly yes
```

## Deploy a new version

On your machine, from the project folder (needs Node, npm, rsync, and `SSH_OPTS` or the config above):

```bash
deploy/push.sh ubuntu@<SERVER_IP> release
```

It builds React, copies the files, installs Python packages, migrates the database and restarts the
app. It ends with `Released.` It publishes your working folder as it is, committed or not.

`release` does **not** update the server configuration. If you changed `Caddyfile`,
`mysql-small.cnf`, `gunicorn.service`, `backup.sh`, `site-manage` or `setup.sh`, also run this on the server:

```bash
sudo bash release/deploy/setup.sh && sudo systemctl restart alexandrutone
```

`setup.sh` keeps your settings and secrets. Never run `setup.sh` or `release.sh` on your own machine.

## HTTPS certificate

**It is automatic. There is nothing to buy, copy or replace.** Caddy gets certificates from
Let's Encrypt for every name in `/etc/caddy/site.env`, renews them well before they expire (at about
a third of their lifetime left) without downtime, and redirects HTTP to HTTPS.

Renewal keeps working as long as:

- ports 80 and 443 are open in the Lightsail firewall,
- the domain's A records point to this server (and no AAAA record points elsewhere),
- the `caddy` service is running and `/var/lib/caddy` is kept.

Let's Encrypt no longer emails expiry warnings, so check now and then, for example monthly. From any machine:

```bash
echo | openssl s_client -connect alexandrutone.com:443 -servername alexandrutone.com 2>/dev/null \
  | openssl x509 -noout -issuer -dates
```

If it expires in less than two weeks, renewal is failing. On the server:

```bash
sudo journalctl -u caddy --since "-7 days" | grep -iE 'error|renew|obtain'
sudo systemctl restart caddy      # tries again, after you have fixed the cause
```

Don't delete `/var/lib/caddy` to force a new certificate: Let's Encrypt limits how often it issues them.

**Adding or changing a domain name** is the only manual step. Point its DNS at the server, then on
the server edit:

- `/etc/caddy/site.env`: `SITE_ADDRESS=alexandrutone.com, www.alexandrutone.com`
- `/etc/alexandrutone.env`: add the name to `DJANGO_ALLOWED_HOSTS`, and `https://<name>` to
  `DJANGO_CSRF_TRUSTED_ORIGINS`

and run `sudo systemctl restart alexandrutone caddy`.

## Everyday tasks

On the server:

```bash
sudo site-manage createsuperuser          # new admin user
sudo site-manage changepassword <email>   # reset an admin password
sudo journalctl -u alexandrutone -n 50    # application log
systemctl status alexandrutone caddy mysql
free -h && df -h /
sudo apt update && sudo apt upgrade       # system updates, now and then
```

Tutorials are edited at https://alexandrutone.com/admin/.

## Backups

The database is dumped nightly to `/var/backups/alexandrutone/`, one file per weekday. These are on
the same disk, so also enable Lightsail automatic snapshots, and copy a dump to your machine now and then:

```bash
ssh $SSH_OPTS ubuntu@<SERVER_IP> 'sudo sh -c "cat /var/backups/alexandrutone/db-$(date +%u).sql.gz"' > backup.sql.gz
```

Today's file exists only after the nightly run (03:00 server time). Keep dumps out of the project:
they contain the admin password hashes.

To restore one (this **replaces** the current data), on the server:

```bash
sudo sh -c 'zcat /var/backups/alexandrutone/db-<1-7>.sql.gz | mysql alexandrutone'
```

## Set up a server from scratch

1. **Lightsail:** OS only, Ubuntu 24.04. Open ports 80 and 443.
2. **Copy the files**, from your machine: `deploy/push.sh ubuntu@<SERVER_IP>` (without `release`).
3. **On the server:** `sudo bash release/deploy/setup.sh`
4. In `/etc/alexandrutone.env`, set
   `DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1,<SERVER_IP>,alexandrutone.com,www.alexandrutone.com`
5. `sudo bash release/deploy/release.sh`
6. **Restore the data** from a backup copied to the server:
   `zcat backup.sql.gz | sudo mysql alexandrutone`.
   Without a backup, load your local seed files (not in Git) and create an admin:
   `cat 01_tutorials.sql 02_tutorials.sql | sudo mysql --default-character-set=utf8mb4 alexandrutone`,
   then `sudo site-manage createsuperuser`.
7. **Switch to HTTPS**, in `/etc/alexandrutone.env`:

   ```
   DJANGO_SECURE_COOKIES=1
   DJANGO_CSRF_TRUSTED_ORIGINS=https://alexandrutone.com,https://www.alexandrutone.com
   ```

   and in `/etc/caddy/site.env`: `SITE_ADDRESS=alexandrutone.com, www.alexandrutone.com`
8. Move the static IP to the new instance (or update the DNS A records), then run
   `sudo systemctl restart alexandrutone caddy`.
