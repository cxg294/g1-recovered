// 动态设置rem基准
function setRemUnit() {
    var container = document.querySelector('.container');
    if (container) {
        // 以设计稿宽度1920px为基准，1rem = 100px
        var baseFontSize = container.clientWidth / 19.2;
        document.documentElement.style.fontSize = baseFontSize + 'px';
    }
}

// 页面加载和窗口变化时调整rem
window.addEventListener('load', setRemUnit);
window.addEventListener('resize', setRemUnit);

// 生成卡片数据
var emotionData = [];
for (var i = 0; i < 12; i++) {
    emotionData.push({
        id: i + 1,
        name: '表情 ' + (i + 1),
        image: 'img/card' + (i + 1) + '.png'
    });
}

class LotteryGame {
    constructor() {
        this.cards = [];
        this.drawnCardIndexes = new Set();
        this.isDrawing = false;
        this.currentHighlight = 0;
        this.drawButton = document.getElementById('drawButton');
        this.resetButton = document.getElementById('resetButton');
        this.cardsGrid = document.getElementById('cardsGrid');
        
        this.resultPopup = document.getElementById('resultPopup');
        this.resultEmoji = document.getElementById('resultEmoji');
        this.popupOkButton = document.getElementById('popupOkButton');
        
        // 音效初始化
        this.tickSound = null;
        this.successSound = null;
        this.initAudio();
        
        this.init();
    }

    init() {
        this.createCards();
        this.bindEvents();
    }

    // 初始化音效
    initAudio() {
        try {
            this.tickSound = new Audio('audio/tick.mp3');
            this.successSound = new Audio('audio/success.mp3');
            
            // 设置音量
            this.tickSound.volume = 0.6;
            this.successSound.volume = 0.8;
            
            // 预加载音频
            this.tickSound.preload = 'auto';
            this.successSound.preload = 'auto';
            
        } catch (e) {
            console.log('音效初始化失败:', e);
        }
    }

    // 播放跑马灯音效
    playTickSound() {
        if (this.tickSound) {
            try {
                this.tickSound.currentTime = 0;
                this.tickSound.play().catch(function(e) {
                    // 静默处理播放失败，避免影响游戏体验
                });
            } catch (e) {
                // 静默处理错误
            }
        }
    }

    // 播放成功音效
    playSuccessSound() {
        if (this.successSound) {
            try {
                this.successSound.currentTime = 0;
                this.successSound.play().catch(function(e) {
                    // 静默处理播放失败，避免影响游戏体验
                });
            } catch (e) {
                // 静默处理错误
            }
        }
    }

    // 创建卡片
    createCards() {
        this.cardsGrid.innerHTML = '';
        
        for (var index = 0; index < emotionData.length; index++) {
            var emotion = emotionData[index];
            var card = document.createElement('div');
            card.className = 'card';
            card.dataset.index = index;
            card.dataset.emotionId = emotion.id;
            
            card.innerHTML = 
                '<div class="card-inner">' +
                    '<div class="card-front">' +
                        '<img src="img/back' + (index + 1) + '.png" alt="卡牌正面 ' + (index + 1) + '" class="card-front-image">' +
                    '</div>' +
                    '<div class="card-back">' +
                        '<img src="' + emotion.image + '" alt="' + emotion.name + '" class="card-image">' +
                    '</div>' +
                '</div>';
            
            this.cardsGrid.appendChild(card);
            this.cards.push(card);
        }
    }

    // 绑定事件
    bindEvents() {
        var self = this;
        this.drawButton.addEventListener('click', function() {
            if (!self.isDrawing) {
                self.startDraw();
            }
        });

        this.resetButton.addEventListener('click', function() {
            if (!self.isDrawing) {
                self.resetGame();
            }
        });

        this.popupOkButton.addEventListener('click', function() {
            self.hideResultPopup();
        });
    }

    // 开始抽奖
    startDraw() {
        if (this.isDrawing) return;
        this.hideResultPopup();

        var availableIndexes = [];
        for (var i = 0; i < this.cards.length; i++) {
            if (!this.drawnCardIndexes.has(i)) {
                availableIndexes.push(i);
            }
        }

        if (availableIndexes.length === 0) {
            alert('所有卡片都已抽完！请点击重置后再开始。');
            return;
        }
        
        this.isDrawing = true;
        this.drawButton.disabled = true;
        this.resetButton.disabled = true;
        this.drawButton.textContent = '抽奖中...';
        
        this.resetCards(false);

        var targetIndex = availableIndexes[Math.floor(Math.random() * availableIndexes.length)];
        this.startMarquee(targetIndex);
    }

    // 重置游戏
    resetGame() {
        this.isDrawing = false;
        this.drawnCardIndexes.clear();
        this.resetCards(true);
        this.hideResultPopup();

        // 恢复按钮状态
        this.drawButton.disabled = false;
        this.resetButton.disabled = false;
        this.drawButton.textContent = '开始抽选';
    }

    // 重置卡片状态
    resetCards(isFullReset) {
        if (typeof isFullReset === 'undefined') {
            isFullReset = false;
        }
        for (var i = 0; i < this.cards.length; i++) {
            var card = this.cards[i];
            card.classList.remove('highlight', 'selected', 'moving-to-box');
            card.style.transform = '';
            card.style.position = '';
            card.style.zIndex = '';
            card.style.top = '';
            card.style.left = '';
            card.style.opacity = '1';

            if (isFullReset) {
                card.classList.remove('flipped');
            }
        }
    }

    // 跑马灯效果 - 随机版本
    startMarquee(targetIndex) {
        var self = this;
        var totalFlashes = 20; // 总共20次闪烁
        var currentFlash = 0;
        var normalSpeed = 80; // 前14次的正常速度 (毫秒)
        var currentSpeed = normalSpeed;
        
        var getRandomCardIndex = function() {
            var availableIndexes = [];
            for (var i = 0; i < self.cards.length; i++) {
                if (!self.cards[i].classList.contains('flipped')) {
                    availableIndexes.push(i);
                }
            }
            return availableIndexes[Math.floor(Math.random() * availableIndexes.length)];
        };
        
        var marquee = function() {
            // 清除所有高亮
            for (var i = 0; i < self.cards.length; i++) {
                self.cards[i].classList.remove('highlight');
            }
            
            currentFlash++;
            
            var currentIndex;
            if (currentFlash === totalFlashes) {
                // 第20次，选中目标卡片
                currentIndex = targetIndex;
            } else {
                // 前19次，随机选择卡片
                currentIndex = getRandomCardIndex();
            }
            
            var currentCard = self.cards[currentIndex];
            if (!currentCard.classList.contains('flipped')) {
                currentCard.classList.add('highlight');
                // 播放跑马灯音效
                self.playTickSound();
            }
            
            // 检查是否结束
            if (currentFlash >= totalFlashes) {
                self.stopMarquee(targetIndex);
                return;
            }
            
            // 计算下次的速度
            if (currentFlash <= 14) {
                // 前14次保持正常速度
                currentSpeed = normalSpeed;
            } else {
                // 后6次逐渐减慢 (15,16,17,18,19次)
                var slowPhase = currentFlash - 14; // 1,2,3,4,5
                var speedIncrease = slowPhase * 60; // 每次增加60ms
                currentSpeed = normalSpeed + speedIncrease;
            }
            
            setTimeout(marquee, currentSpeed);
        };
        
        marquee();
    }

    // 停止跑马灯并选中卡片
    stopMarquee(selectedIndex) {
        // 清除所有高亮
        for (var i = 0; i < this.cards.length; i++) {
            this.cards[i].classList.remove('highlight');
        }
        
        // 选中最终卡片
        var selectedCard = this.cards[selectedIndex];
        selectedCard.classList.add('selected');
        
        // 延迟后翻转卡片
        var self = this;
        setTimeout(function() {
            self.flipCard(selectedCard, selectedIndex);
        }, 150);
    }

    // 翻转卡片
    flipCard(card, index) {
        card.classList.add('flipped');
        
        // 翻转完成后显示弹窗
        var self = this;
        setTimeout(function() {
            self.showResultPopup(emotionData[index]);
            self.finishDraw(index);
        }, 450); // 300ms 翻转动画 + 150ms 停留
    }

    // 显示结果弹窗
    showResultPopup(emotion) {
        this.resultEmoji.innerHTML = '<img src="' + emotion.image + '" alt="' + emotion.name + '" class="result-image">';
        this.resultPopup.classList.add('show');
        // 播放成功音效
        this.playSuccessSound();
    }

    // 隐藏结果弹窗
    hideResultPopup() {
        this.resultPopup.classList.remove('show');
    }

    // 完成抽奖
    finishDraw(selectedIndex) {
        this.isDrawing = false;
        this.drawButton.disabled = false;
        this.resetButton.disabled = false;
        this.drawButton.textContent = '再次抽选';

        this.drawnCardIndexes.add(selectedIndex);
        
        // 隐藏移动的卡片
        var movingCard = document.querySelector('.card.moving-to-box');
        if (movingCard) {
            movingCard.style.opacity = '0';
        }
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', function() {
    new LotteryGame();
    setRemUnit(); // 初始化时也调用一次
    
    // 添加页面加载动画
    var container = document.querySelector('.container');
    container.style.opacity = '0';
    container.style.transform = 'translateY(20px)';
    
    setTimeout(function() {
        container.style.transition = 'all 0.8s ease-out';
        container.style.opacity = '1';
        container.style.transform = 'translateY(0)';
    }, 100);
}); 