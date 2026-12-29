export CHROME=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)
(python3 -m http.server 8765 >/tmp/srv.log 2>&1 &); sleep 1; timeout 500 python3 test.py 2>&1 | grep -vE 'agent-proxy|accounts.google|^If a host|^Allowed dom|^Use the Read'
