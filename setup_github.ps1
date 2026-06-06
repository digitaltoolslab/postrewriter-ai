# GitHubリポジトリ作成 & 初回プッシュスクリプト
# 使い方：GitHubアカウント作成後にPowerShellで実行
# > .\setup_github.ps1 -GitHubUsername あなたのユーザー名

param(
    [Parameter(Mandatory=$true)]
    [string]$GitHubUsername
)

$RepoName = "postrewriter-ai"
$RepoDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "=== PostRewriter AI - GitHub初回セットアップ ===" -ForegroundColor Cyan
Write-Host "ユーザー名: $GitHubUsername"
Write-Host "リポジトリ: $RepoName"
Write-Host ""

# Gitの初期化
Set-Location $RepoDir
git init
git add .
git commit -m "initial commit: PostRewriter AI"

# GitHubにリポジトリ作成（GitHub CLI使用）
Write-Host "GitHubにリポジトリを作成中..." -ForegroundColor Yellow
gh repo create $RepoName --private --source=. --remote=origin --push

Write-Host ""
Write-Host "完了！以下のURLをVercelで設定してください：" -ForegroundColor Green
Write-Host "https://github.com/$GitHubUsername/$RepoName" -ForegroundColor Cyan
