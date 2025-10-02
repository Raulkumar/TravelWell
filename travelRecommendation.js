document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const clearBtn = document.getElementById('clearBtn');
    const resultsContainer = document.getElementById('results-container');

    const apiUrl = './travel_recommendation_api.json';

    async function fetchData() {
        try {
            const response = await fetch(apiUrl);
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching data:', error);
            resultsContainer.innerHTML = '<p style="color:white; text-align:center;">Sorry, we could not fetch recommendations.</p>';
            return null;
        }
    }

    function displayResults(results) {
        resultsContainer.innerHTML = ''; // Clear previous results

        if (results.length === 0) {
            resultsContainer.innerHTML = '<p style="color:white; text-align:center;">No results found.</p>';
            return;
        }

        results.forEach(item => {
            const destinations = item.cities || [item];
            
            destinations.forEach(destination => {
                const card = document.createElement('div');
                card.classList.add('result-card');
                
                card.innerHTML = `
                    <img src="${destination.imageUrl}" alt="${destination.name}">
                    <div class="result-card-content">
                        <h3>${destination.name}</h3>
                        <p>${destination.description}</p>
                        <button>Visit</button>
                    </div>
                `;
                resultsContainer.appendChild(card);
            });
        });
    }

    async function handleSearch() {
        const query = searchInput.value.toLowerCase().trim();
        if (!query) {
            alert('Please enter a valid search query.');
            return;
        }

        const data = await fetchData();
        if (!data) return;

        let results = [];
        const keywords = {
            beach: data.beaches,
            temple: data.temples,
            country: data.countries,
        };

        if (query in keywords) {
            results = keywords[query];
        } else {
             // Search by country name or city name
            data.countries.forEach(country => {
                if (country.name.toLowerCase().includes(query)) {
                    results.push(country);
                } else {
                     country.cities.forEach(city => {
                        if (city.name.toLowerCase().includes(query)) {
                            results.push(city);
                        }
                    });
                }
            });
        }
        
        displayResults(results);
    }

    function clearResults() {
        resultsContainer.innerHTML = '';
        searchInput.value = '';
    }

    searchBtn.addEventListener('click', handleSearch);
    clearBtn.addEventListener('click', clearResults);
    
    // Allow searching with Enter key
    searchInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            handleSearch();
        }
    });
});