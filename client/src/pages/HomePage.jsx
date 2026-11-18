// The home page. Write the page's HTML inside return ( ... ),
// using className instead of class.

import './HomePage.css';

export default function HomePage() {
  return (
	<>
		<header class="top stickyt">
			<h1>Home</h1>
			<h>
				<a className="profile" href="">Profile</a>
				<a href="">link</a>
				<a href="">link</a>
				<a href="">link</a>
				<a href="">link</a>
				<form><input type="text" placeholder="Search"></input></form>
				<hr></hr>
			</h>
		</header>
		<body>
			<div className="sidebar" class="stickyt">
				<div>sidebar</div>
				<div>more sidebar</div>
			</div>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			<h2>bleh</h2>
			
		</body>
		<footer className="bottm stickyb">
			<div>bleh</div>
		</footer>
	</>
  );
}
