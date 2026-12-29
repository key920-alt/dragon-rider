export CHROME=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome|head -1); timeout 560 python3 t4.py $1 2>&1 | grep -vE 'agent-proxy|accounts.google|^If a host|^Allowed dom|^Use the Read'
