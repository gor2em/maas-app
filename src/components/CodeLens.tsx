import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  Code2,
  Wand2,
  Bug,
  RefreshCw,
  Zap,
  TestTube2,
  Copy,
  Check,
  ChevronDown,
  Loader2,
  Square,
  FlaskConical,
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { chat } from '../lib/maas'
import { DEFAULT_CODE_MODEL } from '../lib/models'

/* ─── Constants ─── */
const LANGUAGES = [
  'JavaScript',
  'TypeScript',
  'Python',
  'React / JSX',
  'Vue',
  'Java',
  'Go',
  'Rust',
  'C++',
  'CSS / SCSS',
  'SQL',
  'Bash',
]

// Example snippets per language — each one has a different kind of issue
// so the user can test different CodeLens actions straight away.
const EXAMPLES: Record<string, { code: string; hint: string }> = {
  JavaScript: {
    hint: 'bugs',
    code: `async function fetchUserData(userId) {
  const response = await fetch('/api/users/' + userId);
  const data = response.json();

  if (data.role = 'admin') {
    console.log('Admin user: ' + data.name);
    return data;
  }

  const items = null;
  for (const item of items) {
    console.log(item);
  }
}

fetchUserData(42);`,
  },
  TypeScript: {
    hint: 'refactor',
    code: `interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

function processUsers(users: any[]) {
  var result = [];
  for (var i = 0; i < users.length; i++) {
    var user = users[i];
    if (user.role == 'admin' || user.role == 'superadmin' || user.role == 'moderator') {
      var obj: any = {};
      obj.id = user.id;
      obj.name = user.name;
      obj.email = user.email;
      obj.isPrivileged = true;
      result.push(obj);
    }
  }
  return result;
}

function getUserById(users: any[], id: number) {
  for (var i = 0; i < users.length; i++) {
    if (users[i].id == id) return users[i];
  }
  return null;
}`,
  },
  Python: {
    hint: 'optimize',
    code: `def find_duplicates(numbers: list) -> list:
    duplicates = []
    for i in range(len(numbers)):
        for j in range(len(numbers)):
            if i != j and numbers[i] == numbers[j]:
                if numbers[i] not in duplicates:
                    duplicates.append(numbers[i])
    return duplicates


def count_word_frequency(text: str) -> dict:
    words = text.lower().split()
    frequency = {}
    for word in words:
        count = 0
        for w in words:
            if w == word:
                count += 1
        frequency[word] = count
    return frequency


def get_common_elements(list_a: list, list_b: list) -> list:
    common = []
    for item in list_a:
        if item in list_b:
            if item not in common:
                common.append(item)
    return common`,
  },
  'React / JSX': {
    hint: 'refactor',
    code: `import React from 'react';

export default function UserList() {
  const [users, setUsers] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    setLoading(true);
    fetch('/api/users')
      .then(r => r.json())
      .then(data => {
        setUsers(data);
        setLoading(false);
      })
      .catch(e => {
        setError(e.message);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}
      {users.map((user, index) => (
        <div key={index} style={{padding: '10px', border: '1px solid black', marginBottom: '5px'}}>
          <p style={{fontWeight: 'bold'}}>{user.name}</p>
          <p style={{color: 'gray'}}>{user.email}</p>
          <button onClick={() => {
            fetch('/api/users/' + user.id, { method: 'DELETE' })
              .then(() => setUsers(users.filter(u => u.id !== user.id)));
          }}>Sil</button>
        </div>
      ))}
    </div>
  );
}`,
  },
  Vue: {
    hint: 'explain',
    code: `<template>
  <div class="product-card">
    <img :src="product.imageUrl" :alt="product.name" />
    <h2>{{ product.name }}</h2>
    <p class="price">{{ formattedPrice }}</p>
    <p class="stock" :class="stockClass">{{ stockLabel }}</p>
    <button @click="addToCart" :disabled="product.stock === 0">
      Sepete Ekle
    </button>
  </div>
</template>

<script>
export default {
  props: {
    product: { type: Object, required: true },
    currency: { type: String, default: 'TRY' },
  },
  computed: {
    formattedPrice() {
      return new Intl.NumberFormat('tr-TR', {
        style: 'currency', currency: this.currency,
      }).format(this.product.price);
    },
    stockClass() {
      return this.product.stock > 0 ? 'in-stock' : 'out-of-stock';
    },
    stockLabel() {
      return this.product.stock > 0
        ? \`\${this.product.stock} adet\`
        : 'Stok tükendi';
    },
  },
  methods: {
    addToCart() {
      this.$emit('add-to-cart', this.product.id);
    },
  },
};
</script>`,
  },
  Java: {
    hint: 'bugs',
    code: `import java.util.*;
import java.sql.*;

public class UserRepository {
    private Connection connection;

    public UserRepository(String dbUrl) throws SQLException {
        this.connection = DriverManager.getConnection(dbUrl);
    }

    public User findByUsername(String username) throws SQLException {
        String query = "SELECT * FROM users WHERE username = '" + username + "'";
        Statement stmt = connection.createStatement();
        ResultSet rs = stmt.executeQuery(query);

        if (rs.next()) {
            User user = new User();
            user.setId(rs.getInt("id"));
            user.setUsername(rs.getString("username"));
            user.setPassword(rs.getString("password"));
            return user;
        }
        return null;
    }

    public List<User> getAllUsers() {
        List<User> users = new ArrayList();
        try {
            ResultSet rs = connection.createStatement()
                .executeQuery("SELECT * FROM users");
            while (rs.next()) {
                users.add(new User(rs.getInt("id"), rs.getString("username")));
            }
        } catch (Exception e) {
        }
        return users;
    }
}`,
  },
  Go: {
    hint: 'optimize',
    code: `package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

type Post struct {
	ID    int    \`json:"id"\`
	Title string \`json:"title"\`
	Body  string \`json:"body"\`
}

func fetchAllPosts(ids []int) []Post {
	var posts []Post
	for _, id := range ids {
		url := fmt.Sprintf("https://jsonplaceholder.typicode.com/posts/%d", id)
		resp, err := http.Get(url)
		if err != nil {
			continue
		}
		defer resp.Body.Close()

		var post Post
		json.NewDecoder(resp.Body).Decode(&post)
		posts = append(posts, post)

		time.Sleep(100 * time.Millisecond)
	}
	return posts
}

func main() {
	ids := []int{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}
	posts := fetchAllPosts(ids)
	fmt.Printf("Fetched %d posts\n", len(posts))
}`,
  },
  Rust: {
    hint: 'explain',
    code: `use std::collections::HashMap;

#[derive(Debug, Clone)]
struct Cache<V> {
    store: HashMap<String, V>,
    max_size: usize,
}

impl<V: Clone> Cache<V> {
    fn new(max_size: usize) -> Self {
        Cache {
            store: HashMap::new(),
            max_size,
        }
    }

    fn get(&self, key: &str) -> Option<&V> {
        self.store.get(key)
    }

    fn insert(&mut self, key: String, value: V) -> bool {
        if self.store.len() >= self.max_size {
            if let Some(oldest_key) = self.store.keys().next().cloned() {
                self.store.remove(&oldest_key);
            }
        }
        self.store.insert(key, value).is_none()
    }

    fn contains(&self, key: &str) -> bool {
        self.store.contains_key(key)
    }
}

fn expensive_computation(n: u64) -> u64 {
    (1..=n).filter(|x| x % 2 == 0).map(|x| x * x).sum()
}

fn main() {
    let mut cache: Cache<u64> = Cache::new(100);
    let key = "result_50".to_string();

    let result = if cache.contains(&key) {
        cache.get(&key).copied().unwrap()
    } else {
        let val = expensive_computation(50);
        cache.insert(key, val);
        val
    };

    println!("Result: {}", result);
}`,
  },
  'C++': {
    hint: 'bugs',
    code: `#include <iostream>
#include <string>
#include <vector>

class DynamicArray {
private:
    int* data;
    int size;
    int capacity;

public:
    DynamicArray(int cap) : size(0), capacity(cap) {
        data = new int[capacity];
    }

    void push_back(int value) {
        if (size >= capacity) {
        }
        data[size++] = value;
    }

    int& operator[](int index) {
        return data[index];
    }

    int getSize() { return size; }
};

void processStrings(std::vector<std::string> items) {
    for (int i = 0; i <= items.size(); i++) {
        std::cout << items[i] << std::endl;
    }
}

int main() {
    DynamicArray arr(5);
    for (int i = 0; i < 10; i++) arr.push_back(i);

    int* p = new int(42);
    delete p;
    std::cout << *p << std::endl;

    return 0;
}`,
  },
  'CSS / SCSS': {
    hint: 'refactor',
    code: `.navbar {
  background-color: #1a1a2e;
  height: 72px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 9999;
}

.navbar .nav-links ul li a {
  color: #ffffff !important;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 6px;
}

.navbar .nav-links ul li a:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: #e2e8f0 !important;
}

.hero-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: calc(100vh - 72px);
  margin-top: 72px;
}

.cta-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 48px 24px;
}

.footer-top {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 64px 24px 32px;
}

@media (max-width: 768px) { .hero-section { padding: 40px 16px; } }
@media (max-width: 780px) { .cta-banner { padding: 24px 16px; } }
@media (max-width: 800px) { .navbar { height: 56px; } }`,

  },
  SQL: {
    hint: 'optimize',
    code: `SELECT id, name, email, created_at
FROM users
WHERE email = 'user@example.com'
  AND status = 'active';

SELECT
  u.id,
  u.name,
  (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count,
  (SELECT SUM(amount) FROM orders o WHERE o.user_id = u.id) AS total_spent,
  (SELECT MAX(created_at) FROM orders o WHERE o.user_id = u.id) AS last_order_date
FROM users u
WHERE u.status = 'active';

SELECT p.id, p.title, p.price, c.name AS category
FROM products p
JOIN categories c ON p.category_id = c.id
WHERE p.title LIKE '%laptop%'
   OR p.description LIKE '%laptop%'
ORDER BY p.created_at DESC;

SELECT DISTINCT u.name
FROM users u
WHERE u.id IN (
  SELECT DISTINCT user_id
  FROM orders
  WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    AND status IN ('completed', 'shipped')
);`,
  },
  Bash: {
    hint: 'bugs',
    code: `#!/bin/bash

BACKUP_DIR=/tmp/backups
LOG_FILE=$BACKUP_DIR/backup.log

backup_database() {
  DB_NAME=$1
  PASSWORD="super_secret_123"

  echo "Backing up $DB_NAME..."

  mkdir -p $BACKUP_DIR/$DB_NAME

  FILENAME=$BACKUP_DIR/$DB_NAME/backup_$(date +%Y%m%d).sql

  mysqldump -u root -p$PASSWORD $DB_NAME > $FILENAME

  echo "Done!" >> $LOG_FILE
}

cleanup_old_backups() {
  rm -rf $BACKUP_DIR/*

  echo "Cleaned up backups"
}

backup_database $1
cleanup_old_backups`,
  },
}

const ACTIONS = [
  {
    id: 'explain',
    label: 'Açıkla',
    icon: Wand2,
    color: 'indigo',
    prompt: 'Explain this code clearly, step by step. Describe what each part does.',
  },
  {
    id: 'bugs',
    label: 'Hata Bul',
    icon: Bug,
    color: 'red',
    prompt:
      'Analyze this code for bugs, security issues, and potential problems. List them clearly with line references.',
  },
  {
    id: 'refactor',
    label: 'Refactor',
    icon: RefreshCw,
    color: 'emerald',
    prompt:
      'Refactor this code to be cleaner and follow best practices. Show the improved version with an explanation of changes.',
  },
  {
    id: 'optimize',
    label: 'Optimize',
    icon: Zap,
    color: 'amber',
    prompt: 'Optimize this code for better performance. Explain the optimizations made.',
  },
  {
    id: 'tests',
    label: 'Test Yaz',
    icon: TestTube2,
    color: 'violet',
    prompt:
      'Write comprehensive unit tests for this code. Use appropriate testing patterns for the language.',
  },
] as const

type ActionId = (typeof ACTIONS)[number]['id']

/* ─── Sub-components ─── */
function CopyBtn({ text, label = 'Kopyala' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-slate-500 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-gray-700 transition-all border border-slate-200 dark:border-gray-700"
    >
      {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
      {copied ? 'Kopyalandı' : label}
    </button>
  )
}

/* ─── Main Component ─── */
export default function CodeLens() {
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('JavaScript')
  const [result, setResult] = useState('')
  const [streamingResult, setStreamingResult] = useState('')
  const [activeAction, setActiveAction] = useState<ActionId | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  function loadExample() {
    const example = EXAMPLES[language]
    if (example) {
      setCode(example.code)
      setResult('')
      setStreamingResult('')
    }
  }

  function handleLanguageChange(lang: string) {
    setLanguage(lang)
    setResult('')
    setStreamingResult('')
  }

  async function analyze(action: (typeof ACTIONS)[number]) {
    if (!code.trim() || isLoading) return

    setActiveAction(action.id)
    setIsLoading(true)
    setResult('')
    setStreamingResult('')

    const controller = new AbortController()
    abortRef.current = controller

    try {
      let full = ''
      await chat({
        model: DEFAULT_CODE_MODEL,
        messages: [
          {
            role: 'system',
            content: `You are an expert software engineer specializing in ${language}. Respond in the same language the user writes in (Turkish or English). Format your response with markdown, use code blocks for code examples.`,
          },
          {
            role: 'user',
            content: `Language: **${language}**\n\n\`\`\`${language.split(' ')[0].toLowerCase()}\n${code}\n\`\`\`\n\n${action.prompt}`,
          },
        ],
        onChunk: (chunk) => {
          full += chunk
          setStreamingResult(full)
        },
        signal: controller.signal,
      })
      setResult(full)
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setResult(`❌ **Hata:** ${(err as Error).message}`)
      }
    } finally {
      setIsLoading(false)
      setStreamingResult('')
      abortRef.current = null
    }
  }

  const displayResult = isLoading ? streamingResult : result

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-sm shadow-emerald-200 dark:shadow-emerald-900/30">
            <Code2 size={19} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-800 dark:text-white">Kod Analizi</h1>
            <p className="text-xs text-slate-500 dark:text-gray-400">
              Kodu analiz et, hataları bul, iyileştir
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-800">
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
          <span className="text-xs text-slate-500 dark:text-gray-400">{DEFAULT_CODE_MODEL}</span>
        </div>
      </div>

      {/* Split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" style={{ height: 'calc(100vh - 9rem)' }}>
        {/* Left — Code input */}
        <div className="flex flex-col rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-b border-slate-100 dark:border-gray-800 bg-slate-50/50 dark:bg-gray-900/50">
            {/* Language selector */}
            <div className="relative">
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="appearance-none pl-3 pr-7 py-1.5 rounded-lg border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={11}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
            </div>

            {/* Divider */}
            <div className="w-px h-5 bg-slate-200 dark:bg-gray-700" />

            {/* Load example button */}
            {EXAMPLES[language] && (
              <button
                onClick={loadExample}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-dashed border-emerald-300 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150"
                title={`${language} için örnek kodu yükle`}
              >
                <FlaskConical size={11} />
                Örnek Yükle
              </button>
            )}

            {/* Divider */}
            <div className="w-px h-5 bg-slate-200 dark:bg-gray-700" />
            <div className="flex gap-1.5 flex-wrap">
              {ACTIONS.map((action) => {
                const Icon = action.icon
                const isActive = activeAction === action.id && isLoading
                return (
                  <button
                    key={action.id}
                    onClick={() => analyze(action)}
                    disabled={isLoading || !code.trim()}
                    title={action.prompt}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : 'border border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-800 hover:border-emerald-300 dark:hover:border-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed'
                    }`}
                  >
                    {isActive ? (
                      <Loader2 size={11} className="animate-spin" />
                    ) : (
                      <Icon size={11} />
                    )}
                    {action.label}
                  </button>
                )
              })}

              {isLoading && (
                <button
                  onClick={() => abortRef.current?.abort()}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-red-200 dark:border-red-900 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all"
                >
                  <Square size={10} fill="currentColor" />
                  Durdur
                </button>
              )}
            </div>
          </div>

          {/* Code textarea */}
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={
              EXAMPLES[language]
                ? `// ${language} kodunuzu buraya yapıştırın...\n// ya da "Örnek Yükle" butonuna tıklayın`
                : `// ${language} kodunuzu buraya yapıştırın...`
            }
            spellCheck={false}
            className="flex-1 w-full p-4 bg-transparent text-slate-800 dark:text-gray-200 font-mono text-sm resize-none focus:outline-none placeholder-slate-300 dark:placeholder-gray-700 leading-relaxed"
          />

          {/* Footer */}
          <div className="px-4 py-2 border-t border-slate-100 dark:border-gray-800 flex items-center justify-between">
            <span className="text-xs text-slate-400 dark:text-gray-600">
              {code.split('\n').length} satır • {code.length} karakter
            </span>
            {code && <CopyBtn text={code} label="Kodu kopyala" />}
          </div>
        </div>

        {/* Right — Result panel */}
        <div className="flex flex-col rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
          {/* Panel header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-gray-800 bg-slate-50/50 dark:bg-gray-900/50">
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full transition-colors ${
                  isLoading
                    ? 'bg-amber-400 animate-pulse'
                    : displayResult
                      ? 'bg-emerald-400'
                      : 'bg-slate-300 dark:bg-gray-600'
                }`}
              />
              <span className="text-xs font-medium text-slate-500 dark:text-gray-400">
                {isLoading
                  ? `${ACTIONS.find((a) => a.id === activeAction)?.label ?? 'Analiz'} ediliyor…`
                  : displayResult
                    ? 'Analiz tamamlandı'
                    : 'Analiz sonucu'}
              </span>
            </div>
            {displayResult && <CopyBtn text={displayResult} />}
          </div>

          {/* Result content */}
          <div className="flex-1 overflow-y-auto p-4">
            {!displayResult && !isLoading ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-full text-center gap-3"
              >
                <Code2 size={40} className="text-slate-200 dark:text-gray-700" />
                <p className="text-sm text-slate-400 dark:text-gray-600">
                  {code.trim()
                    ? 'Yukarıdan bir işlem seçin'
                    : 'Kod yapıştırın veya örnek yükleyin'}
                </p>
                {EXAMPLES[language] && !code.trim() && (
                  <button
                    onClick={loadExample}
                    className="px-3 py-1.5 rounded-lg border border-dashed border-emerald-300 dark:border-emerald-800 text-xs text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-all"
                  >
                    {language} örneğini yükle →{' '}
                    <span className="font-medium">
                      {EXAMPLES[language].hint === 'bugs'
                        ? '🐛 Hata Bul'
                        : EXAMPLES[language].hint === 'refactor'
                          ? '🔧 Refactor'
                          : EXAMPLES[language].hint === 'optimize'
                            ? '⚡ Optimize'
                            : '📖 Açıkla'}
                    </span>
                  </button>
                )}
                <p className="text-xs text-slate-300 dark:text-gray-700">
                  Model: {DEFAULT_CODE_MODEL}
                </p>
              </motion.div>
            ) : (
              <div className="prose prose-slate dark:prose-invert prose-sm max-w-none prose-pre:bg-gray-900 prose-pre:rounded-xl prose-code:text-xs">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{displayResult}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
